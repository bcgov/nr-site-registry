import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { SiteProfiles } from '../../entities/siteProfiles.entity';
import { LoggerService } from '../../logger/logger.service';
import { UserActionEnum } from '../../common/userActionEnum';
import { SRApprovalStatusEnum } from '../../common/srApprovalStatusEnum';
import { plainToInstance } from 'class-transformer';
import { SnapshotsService } from '../snapshot/snapshot.service';
import { UserTypeEum } from '../../common/userType';
import { SiteProfilesDTO } from '../../dto/disclosure.dto';
import { ProfileQuestions } from '../../entities/profileQuestions.entity';
import { SiteProfileOwners } from '../../entities/siteProfileOwners.entity';
import { SitePartics } from '../../entities/sitePartics.entity';
import { SiteSubdivisions } from '../../entities/siteSubdivisions.entity';
import { ProfileAnswers } from '../../entities/profileAnswers.entity';
import {
  buildPublicDisclosure,
  DisclosureAnswerSource,
  DisclosureParticipantSource,
  DisclosureQuestionSource,
  DisclosureSubdivisionSource,
} from './publicDisclosure';

@Injectable()
export class DisclosureService {
  constructor(
    @InjectRepository(SiteProfiles)
    private readonly disclosureRepository: Repository<SiteProfiles>,
    @InjectRepository(ProfileQuestions)
    private readonly profileQuestionsRepository: Repository<ProfileQuestions>,
    @InjectRepository(SiteProfileOwners)
    private readonly ownersRepository: Repository<SiteProfileOwners>,
    @InjectRepository(SitePartics)
    private readonly participantsRepository: Repository<SitePartics>,
    @InjectRepository(SiteSubdivisions)
    private readonly subdivisionsRepository: Repository<SiteSubdivisions>,
    @InjectRepository(ProfileAnswers)
    private readonly profileAnswersRepository: Repository<ProfileAnswers>,
    private readonly sitesLogger: LoggerService,
    private snapshotService: SnapshotsService,
  ) {}

  /**
   * Retrieves site profiles for a given site ID.
   *
   * @param siteId - The ID of the site whose profiles are to be fetched.
   * @returns A promise that resolves to an array of SiteProfiles entities.
   * @throws Error if there is an issue retrieving the data.
   */
  async getSiteDisclosureBySiteId(
    siteId: string,
    showPending: boolean,
    user: any,
  ) {
    try {
      this.sitesLogger.log(
        'DisclosureService.getSiteDisclosureBySiteId() start',
      );
      // Fetch site profiles based on the provided siteId
      let result: SiteProfiles[] = [];
      if (user?.identity_provider === UserTypeEum.IDIR) {
        result = await this.disclosureRepository.find({
          where: { siteId },
          relations: ['siteProfileLandUses', 'profileAnswers'],
        });

        if (showPending) {
          result = result.filter(
            (profile) =>
              profile.srAction === SRApprovalStatusEnum.PENDING ||
              profile.siteProfileLandUses?.some(
                (ref) => ref.srAction === SRApprovalStatusEnum.PENDING,
              ),
          );
        }
      } else {
        const userId: string = user?.sub ? user.sub : '';
        if (userId?.length === 0) {
          this.sitesLogger.log(
            'An invalid user was passed into DisclosureService.getSiteDisclosureBySiteId() end',
          );
          return [];
        } else {
          const snapshot = await this.snapshotService.getMostRecentSnapshot(
            siteId,
            userId,
          );
          if (!snapshot) {
            return [];
          } else {
            result = snapshot?.snapshotData?.profiles;
          }
        }
      }

      if (!result?.length) {
        return [];
      } else {
        result.sort(
          (left, right) =>
            new Date(right.dateCompleted).getTime() -
            new Date(left.dateCompleted).getTime(),
        );
        const [questions, owners, subdivisions, participants, storedAnswers] =
          await this.loadDisclosureContext(siteId, result);

        const enrichedResults = result.map((profile) => {
          const publicView = buildPublicDisclosure({
            profile,
            questions,
            answers: answersForProfile(profile, storedAnswers),
            owners: owners.filter((owner) =>
              sameInstant(owner.dateCompleted, profile.dateCompleted),
            ),
            participants,
            subdivisions,
          });
          const {
            plannedActivityComment: _plannedActivityComment,
            siteDisclosureComment: _siteDisclosureComment,
            govDocumentsComment: _govDocumentsComment,
            ...displayFields
          } = publicView;

          return {
            ...profile,
            ...displayFields,
            srAction: profile.srAction === SRApprovalStatusEnum.PUBLIC,
            siteProfileSchedule2Refs: profile?.siteProfileLandUses?.map(
              (ref) => ({
                ...ref,
                id: profile.siteId + '-' + ref.lutCode,
                schedule2ReferenceCode: ref.lutCode,
                userAction: ref.userAction ?? UserActionEnum.DEFAULT,
                srValue: ref.srAction === SRApprovalStatusEnum.PUBLIC,
                srAction: ref.srAction,
              }),
            ),
          };
        });
        this.sitesLogger.log(
          'DisclosureService.getSiteDisclosureBySiteId() end',
        );
        // Convert the transformed objects into DTOs
        const disclosure = plainToInstance(SiteProfilesDTO, enrichedResults);
        return disclosure;
      }
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in DisclosureService.getSiteDisclosureBySiteId() end',
        JSON.stringify(error),
      );
      // Log or handle the error as necessary
      throw new HttpException(
        `Failed to retrieve site disclosures for siteId ${siteId}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  private async loadDisclosureContext(
    siteId: string,
    profiles: SiteProfiles[],
  ) {
    const [questionRows, ownerRows, subdivisionRows, answerRows] =
      await Promise.all([
        this.profileQuestionsRepository.find({ relations: ['category'] }),
        this.ownersRepository.find({ where: { siteId } }),
        this.subdivisionsRepository.find({
          where: { siteId },
          relations: ['subdivision'],
        }),
        this.profileAnswersRepository.find({ where: { siteId } }),
      ]);

    const participantIds = new Set<string>();
    for (const profile of profiles) {
      for (const id of [
        profile.completorParticId,
        profile.contactParticId,
        profile.rwmParticId,
        profile.siteRegParticId,
      ]) {
        if (id != null && `${id}` !== '') {
          participantIds.add(String(id));
        }
      }
    }
    for (const owner of ownerRows) {
      if (owner.spId) {
        participantIds.add(String(owner.spId));
      }
    }

    const participantRows = participantIds.size
      ? await this.participantsRepository.find({
          where: { id: In([...participantIds]) },
          relations: ['psnorg'],
        })
      : [];

    const questions: DisclosureQuestionSource[] = questionRows.map(
      (question) => ({
        id: String(question.id),
        description: question.description,
        sequenceNo: question.sequenceNo,
        effectiveDate: question.effectiveDate,
        expiryDate: question.expiryDate,
        categoryId: String(question.categoryId),
        categoryDescription: question.category?.description ?? '',
        categorySequence: question.category?.sequenceNo ?? 0,
      }),
    );
    const participants: DisclosureParticipantSource[] = participantRows.map(
      (participant) => ({
        id: String(participant.id),
        displayName: participant.psnorg?.displayName ?? null,
        srAction: participant.srAction ?? null,
      }),
    );
    const subdivisions: DisclosureSubdivisionSource[] = subdivisionRows.map(
      (row) => ({
        pid: row.subdivision?.pid ?? null,
        srAction: row.srAction ?? null,
      }),
    );

    return [
      questions,
      ownerRows,
      subdivisions,
      participants,
      answerRows,
    ] as const;
  }
}

function answersForProfile(
  profile: {
    dateCompleted: Date | string;
    profileAnswers?: Array<{
      questionId?: string;
      question?: { id?: string };
    }>;
  },
  storedAnswers: ProfileAnswers[],
): DisclosureAnswerSource[] {
  const embedded = (profile.profileAnswers ?? [])
    .map((answer) => ({
      questionId: String(answer.questionId ?? answer.question?.id ?? ''),
    }))
    .filter((answer) => answer.questionId !== '');
  if (embedded.length > 0) {
    return embedded;
  }
  return storedAnswers
    .filter((answer) =>
      sameInstant(answer.sprofDateCompleted, profile.dateCompleted),
    )
    .map((answer) => ({ questionId: String(answer.questionId) }));
}

function sameInstant(left: Date | string, right: Date | string): boolean {
  const leftTime = new Date(left).getTime();
  const rightTime = new Date(right).getTime();
  return !Number.isNaN(leftTime) && leftTime === rightTime;
}
