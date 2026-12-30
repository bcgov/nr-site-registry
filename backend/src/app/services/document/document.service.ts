import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SiteDocs } from '../../entities/siteDocs.entity';
import { IsNull, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { DocumentDto } from '../../dto/document.dto';
import { LoggerService } from '../../logger/logger.service';
import { SRApprovalStatusEnum } from '../../common/srApprovalStatusEnum';
import { SnapshotsService } from '../snapshot/snapshot.service';
import { UserTypeEum } from '../../common/userType';
import { formatDateOnlyToIso } from '../../utils/date.util';
import {
  formatParticipantLocation,
  isDocumentAuthorRole,
} from '../../utils/participant.util';

@Injectable()
export class DocumentService {
  constructor(
    @InjectRepository(SiteDocs)
    private siteDocsRepository: Repository<SiteDocs>,
    private readonly sitesLogger: LoggerService,
    private snapshotService: SnapshotsService,
  ) {}

  /**
   * Retrieves site documents by site ID and transforms the data into a specific format.
   * Preserves all document-participant relationships and their roles independently,
   * never misclassifying reviewers or recipients as authors.
   *
   * @param siteId - The ID of the site to retrieve documents for.
   * @returns A promise that resolves to an array of DocumentDto objects.
   * @throws Error if there is an issue retrieving the data.
   */
  async getSiteDocumentsBySiteId(
    siteId: string,
    showPending: boolean,
    user: any,
  ) {
    try {
      this.sitesLogger.log('DocumentService.getSiteDocumentsBySiteId() start');
      this.sitesLogger.debug(
        'DocumentService.getSiteDocumentsBySiteId() start',
      );
      let result: SiteDocs[] = [];
      const relations = [
        'siteDocPartics',
        'siteDocPartics.psnorg',
        'siteDocPartics.psnorg.sisAddresses',
        'siteDocPartics.dprCode2',
      ];
      if (user?.identity_provider === UserTypeEum.IDIR) {
        if (showPending) {
          result = await this.siteDocsRepository.find({
            where: {
              siteId,
              srAction: SRApprovalStatusEnum.PENDING,
              whoDeleted: IsNull(),
              whenDeleted: IsNull(),
            },
            relations,
          });
        } else {
          result = await this.siteDocsRepository.find({
            where: { siteId, whoDeleted: IsNull(), whenDeleted: IsNull() },
            relations,
          });
        }
      } else {
        const userId: string = user?.sub ? user.sub : '';
        if (userId?.length === 0) {
          this.sitesLogger.log(
            'An invalid user was passed into DocumentService.getSiteDocumentsBySiteId() end',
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
            result = snapshot?.snapshotData?.documents ?? [];
          }
        }
      }

      const response = result.map((res) => {
        const formattedSubmissionDate = formatDateOnlyToIso(
          res?.submissionDate,
        );
        const formattedDocumentDate = formatDateOnlyToIso(res?.documentDate);

        const activePartics = (res.siteDocPartics ?? []).filter(
          (sdp) => !sdp.whoDeleted && !sdp.whenDeleted,
        );

        const documentParticipants = activePartics
          .map((sdp) => {
            const dprCode = sdp.dprCode?.trim() || '';
            const roleDescription =
              sdp.dprCode2?.description?.trim() || dprCode;
            return {
              docParticId: sdp.id,
              psnorgId: sdp.psnorgId,
              displayName: sdp.psnorg?.displayName?.trim() || '',
              organizationName: sdp.psnorg?.organizationName?.trim() || '',
              location: formatParticipantLocation(sdp.psnorg),
              dprCode,
              roleDescription,
              srAction: sdp.srAction,
              srValue: sdp.srAction === SRApprovalStatusEnum.PUBLIC,
            };
          })
          .sort((a, b) => {
            const rank = (code: string) => {
              const normalized = code.toUpperCase();
              if (normalized === 'ATH') return 0;
              if (normalized === 'CATH') return 1;
              return 2;
            };
            const rankDiff = rank(a.dprCode) - rank(b.dprCode);
            if (rankDiff !== 0) {
              return rankDiff;
            }
            return Number(a.docParticId ?? 0) - Number(b.docParticId ?? 0);
          });

        const primaryAuthor =
          documentParticipants.find((p) => isDocumentAuthorRole(p.dprCode)) ??
          null;

        return {
          id: res.id,
          siteId: res.siteId,
          title: res.title,
          submissionDate: formattedSubmissionDate,
          srAction: res.srAction === SRApprovalStatusEnum.PUBLIC,
          documentDate: formattedDocumentDate,
          bucketId: res.bucketId,
          objectId: res.objectId,
          whenCreated: res.whenCreated,
          whenUpdated: res.whenUpdated,
          docParticId: primaryAuthor?.docParticId ?? null,
          psnorgId: primaryAuthor?.psnorgId ?? '',
          displayName: primaryAuthor?.displayName ?? '',
          organizationName: primaryAuthor?.organizationName ?? '',
          location: primaryAuthor?.location ?? '',
          dprCode: primaryAuthor?.dprCode ?? null,
          roleDescription: primaryAuthor?.roleDescription ?? null,
          documentParticipants,
        };
      });

      this.sitesLogger.log('DocumentService.getSiteDocumentsBySiteId() end');
      this.sitesLogger.debug('DocumentService.getSiteDocumentsBySiteId() end');
      return plainToInstance(DocumentDto, response);
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in DocumentService.getSiteDocumentsBySiteId() end',
        JSON.stringify(error),
      );
      throw new HttpException(
        `Failed to retrieve site documents by site ID: ${siteId}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
