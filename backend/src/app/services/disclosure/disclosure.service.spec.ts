import { Test, TestingModule } from '@nestjs/testing';
import { DisclosureService } from './disclosure.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SiteProfiles } from '../../entities/siteProfiles.entity';
import { LoggerService } from '../../logger/logger.service';
import { UserTypeEum } from '../../common/userType';
import { SnapshotsService } from '../snapshot/snapshot.service';
import { ProfileQuestions } from '../../entities/profileQuestions.entity';
import { SiteProfileOwners } from '../../entities/siteProfileOwners.entity';
import { SitePartics } from '../../entities/sitePartics.entity';
import { SiteSubdivisions } from '../../entities/siteSubdivisions.entity';
import { ProfileAnswers } from '../../entities/profileAnswers.entity';
import { SRApprovalStatusEnum } from '../../common/srApprovalStatusEnum';
import { HttpException } from '@nestjs/common';

describe('DisclosureService', () => {
  let service: DisclosureService;
  let disclosureRepository: { find: jest.Mock };
  let profileQuestionsRepository: { find: jest.Mock };
  let ownersRepository: { find: jest.Mock };
  let participantsRepository: { find: jest.Mock };
  let subdivisionsRepository: { find: jest.Mock };
  let profileAnswersRepository: { find: jest.Mock };
  let snapshotService: { getMostRecentSnapshot: jest.Mock };
  let sitesLogger: { log: jest.Mock; error: jest.Mock };

  beforeEach(async () => {
    disclosureRepository = { find: jest.fn() };
    profileQuestionsRepository = { find: jest.fn().mockResolvedValue([]) };
    ownersRepository = { find: jest.fn().mockResolvedValue([]) };
    participantsRepository = { find: jest.fn().mockResolvedValue([]) };
    subdivisionsRepository = { find: jest.fn().mockResolvedValue([]) };
    profileAnswersRepository = { find: jest.fn().mockResolvedValue([]) };
    snapshotService = { getMostRecentSnapshot: jest.fn() };
    sitesLogger = { log: jest.fn(), error: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DisclosureService,
        {
          provide: getRepositoryToken(SiteProfiles),
          useValue: disclosureRepository,
        },
        {
          provide: getRepositoryToken(ProfileQuestions),
          useValue: profileQuestionsRepository,
        },
        {
          provide: getRepositoryToken(SiteProfileOwners),
          useValue: ownersRepository,
        },
        {
          provide: getRepositoryToken(SitePartics),
          useValue: participantsRepository,
        },
        {
          provide: getRepositoryToken(SiteSubdivisions),
          useValue: subdivisionsRepository,
        },
        {
          provide: getRepositoryToken(ProfileAnswers),
          useValue: profileAnswersRepository,
        },
        { provide: SnapshotsService, useValue: snapshotService },
        { provide: LoggerService, useValue: sitesLogger },
      ],
    }).compile();

    service = module.get<DisclosureService>(DisclosureService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getSiteDisclosureBySiteId', () => {
    describe('IDIR user', () => {
      const idirUser = { identity_provider: UserTypeEum.IDIR };

      it('should return empty array when no profiles found', async () => {
        disclosureRepository.find.mockResolvedValueOnce([]);

        const result = await service.getSiteDisclosureBySiteId(
          '1',
          false,
          idirUser,
        );

        expect(result).toEqual([]);
        expect(disclosureRepository.find).toBeCalledWith({
          where: { siteId: '1' },
          relations: ['siteProfileLandUses', 'profileAnswers'],
        });
      });

      it('should return enriched site profiles', async () => {
        const siteId = '1';
        const dateCompleted = new Date();
        const mockProfiles = generateMockSiteProfile(siteId, dateCompleted);

        disclosureRepository.find.mockResolvedValueOnce(mockProfiles);

        const result = await service.getSiteDisclosureBySiteId(
          siteId,
          false,
          idirUser,
        );

        expect(result).toBeDefined();
        expect(result.length).toBe(1);
        expect(result[0].historicalQuestionsApply).toBe(false);
        expect(profileQuestionsRepository.find).toHaveBeenCalled();
      });

      it('should filter by pending srAction when showPending is true', async () => {
        const siteId = '1';
        const dateCompleted = new Date();

        const mockProfiles = [
          {
            ...generateMockSiteProfile(siteId, dateCompleted)[0],
            srAction: SRApprovalStatusEnum.PENDING,
            siteProfileLandUses: [],
          },
          {
            ...generateMockSiteProfile(siteId, dateCompleted)[0],
            srAction: SRApprovalStatusEnum.PUBLIC,
            siteProfileLandUses: [],
          },
        ];

        disclosureRepository.find.mockResolvedValueOnce(mockProfiles);

        const result = await service.getSiteDisclosureBySiteId(
          siteId,
          true,
          idirUser,
        );

        // Only the PENDING profile should survive the filter
        expect(result.length).toBe(1);
      });

      it('should throw HttpException when repository find fails', async () => {
        disclosureRepository.find.mockRejectedValueOnce(new Error('DB error'));

        await expect(
          service.getSiteDisclosureBySiteId('1', false, idirUser),
        ).rejects.toThrow(HttpException);

        expect(sitesLogger.error).toHaveBeenCalled();
      });
    });

    describe('Non-IDIR user', () => {
      const externalUser = { identity_provider: 'bceid', sub: 'user-123' };

      it('should return empty array when no sub is present', async () => {
        const result = await service.getSiteDisclosureBySiteId(
          '1',
          false,
          { identity_provider: 'bceid', sub: '' }, // empty sub
        );

        expect(result).toEqual([]);
        expect(snapshotService.getMostRecentSnapshot).not.toHaveBeenCalled();
      });

      it('should return empty array when no snapshot found', async () => {
        snapshotService.getMostRecentSnapshot.mockResolvedValueOnce(null);

        const result = await service.getSiteDisclosureBySiteId(
          '1',
          false,
          externalUser,
        );

        expect(result).toEqual([]);
        expect(snapshotService.getMostRecentSnapshot).toHaveBeenCalledWith(
          '1',
          'user-123',
        );
      });

      it('should return profiles from snapshot when snapshot exists', async () => {
        const siteId = '1';
        const dateCompleted = new Date();
        const mockProfiles = generateMockSiteProfile(siteId, dateCompleted);

        snapshotService.getMostRecentSnapshot.mockResolvedValueOnce({
          snapshotData: { profiles: mockProfiles },
        });

        const result = await service.getSiteDisclosureBySiteId(
          siteId,
          false,
          externalUser,
        );

        expect(result).toBeDefined();
        expect(snapshotService.getMostRecentSnapshot).toHaveBeenCalledWith(
          siteId,
          'user-123',
        );
      });

      it('shows only snapshot answers of Yes and drops unanswered questions', async () => {
        const completed = new Date('2024-01-01');
        const mockProfiles = [
          {
            siteId: '1',
            dateCompleted: completed,
            srAction: SRApprovalStatusEnum.PUBLIC,
            whoCreated: 'Mid',
            whenCreated: completed,
            siteProfileLandUses: [],
            profileAnswers: [{ questionId: '10' }],
          },
        ];
        profileQuestionsRepository.find.mockResolvedValueOnce([
          {
            id: '10',
            description: 'Was soil tested?',
            sequenceNo: '1',
            effectiveDate: new Date('2010-01-01'),
            expiryDate: null,
            categoryId: '1',
            category: { id: '1', description: 'Soil', sequenceNo: '1' },
          },
          {
            id: '11',
            description: 'Was vapour tested?',
            sequenceNo: '2',
            effectiveDate: new Date('2010-01-01'),
            expiryDate: null,
            categoryId: '1',
            category: { id: '1', description: 'Soil', sequenceNo: '1' },
          },
        ]);

        snapshotService.getMostRecentSnapshot.mockResolvedValueOnce({
          snapshotData: { profiles: mockProfiles },
        });

        const result = await service.getSiteDisclosureBySiteId(
          '1',
          false,
          externalUser,
        );

        expect(result[0].questionGroups).toEqual([
          {
            categoryId: '1',
            category: 'Soil',
            questions: [
              {
                questionId: '10',
                question: 'Was soil tested?',
                response: 'Yes',
              },
              {
                questionId: '11',
                question: 'Was vapour tested?',
                response: '',
              },
            ],
          },
        ]);
      });

      it('uses stored answers when the snapshot profile has none embedded', async () => {
        const completed = new Date('2024-01-01');
        snapshotService.getMostRecentSnapshot.mockResolvedValueOnce({
          snapshotData: {
            profiles: [
              {
                siteId: '1',
                dateCompleted: completed,
                srAction: SRApprovalStatusEnum.PUBLIC,
                whoCreated: 'Mid',
                whenCreated: completed,
                siteProfileLandUses: [],
                profileAnswers: [],
                plannedActivityComment: 'N/A',
              },
            ],
          },
        });
        profileQuestionsRepository.find.mockResolvedValueOnce([
          {
            id: '10',
            description: 'Was soil tested?',
            sequenceNo: '1',
            effectiveDate: new Date('2010-01-01'),
            expiryDate: null,
            categoryId: '1',
            category: { id: '1', description: 'Soil', sequenceNo: '1' },
          },
        ]);
        profileAnswersRepository.find.mockResolvedValueOnce([
          {
            siteId: '1',
            questionId: '10',
            sprofDateCompleted: completed,
          },
        ]);

        const result = await service.getSiteDisclosureBySiteId(
          '1',
          false,
          externalUser,
        );

        expect(result[0].questionGroups).toEqual([
          {
            categoryId: '1',
            category: 'Soil',
            questions: [
              {
                questionId: '10',
                question: 'Was soil tested?',
                response: 'Yes',
              },
            ],
          },
        ]);
        expect(result[0].plannedActivityComment).toBe('N/A');
      });

      it('should return schedule2 refs from snapshot siteProfileLandUses', async () => {
        const mockProfiles = [
          {
            siteId: '1',
            dateCompleted: new Date('2024-01-01'),
            srAction: SRApprovalStatusEnum.PUBLIC,
            whoCreated: 'Mid',
            whenCreated: new Date('2024-01-01'),
            siteProfileLandUses: [
              {
                lutCode: 'RES',
                srAction: SRApprovalStatusEnum.PUBLIC,
                whoCreated: 'Mid',
                whenCreated: new Date('2024-01-01'),
              },
              {
                lutCode: 'COM',
                srAction: SRApprovalStatusEnum.PUBLIC,
                whoCreated: 'Mid',
                whenCreated: new Date('2024-01-01'),
              },
            ],
            profileAnswers: [],
          },
        ];

        snapshotService.getMostRecentSnapshot.mockResolvedValueOnce({
          snapshotData: { profiles: mockProfiles },
        });

        const result = await service.getSiteDisclosureBySiteId(
          '1',
          false,
          externalUser,
        );

        expect(result).toBeDefined();
        expect(result[0].siteProfileSchedule2Refs).toHaveLength(2);
        expect(result[0].siteProfileSchedule2Refs[0]).toMatchObject({
          schedule2ReferenceCode: 'RES',
          srValue: true,
        });
        expect(result[0].siteProfileSchedule2Refs[1]).toMatchObject({
          schedule2ReferenceCode: 'COM',
          srValue: true,
        });
      });

      it('lists only public subdivision PIDs for a snapshot profile', async () => {
        const mockProfiles = [
          {
            siteId: '1',
            dateCompleted: new Date('2024-01-01'),
            srAction: SRApprovalStatusEnum.PUBLIC,
            whoCreated: 'Mid',
            whenCreated: new Date('2024-01-01'),
            siteProfileLandUses: [],
            profileAnswers: [],
          },
        ];
        subdivisionsRepository.find.mockResolvedValueOnce([
          {
            srAction: SRApprovalStatusEnum.PUBLIC,
            subdivision: { pid: '42' },
          },
          {
            srAction: SRApprovalStatusEnum.PENDING,
            subdivision: { pid: '99' },
          },
        ]);

        snapshotService.getMostRecentSnapshot.mockResolvedValueOnce({
          snapshotData: { profiles: mockProfiles },
        });

        const result = await service.getSiteDisclosureBySiteId(
          '1',
          false,
          externalUser,
        );

        expect(result[0].pids).toEqual(['000-000-042']);
        expect(result[0].historicalQuestionsApply).toBe(false);
      });
    });
  });
});

export function generateMockSiteProfile(siteId: string, dateCompleted: Date) {
  return [
    {
      siteId,
      dateCompleted,
      srAction: SRApprovalStatusEnum.PUBLIC,
      localAuthDateRecd: new Date(),
      localAuthName: 'Local Auth Name',
      localAuthAgency: 'Local Auth Agency',
      whoCreated: 'Test User',
      whenCreated: new Date(),
      siteProfileLandUses: [],
      siteProfileQA: [],
    },
  ];
}
