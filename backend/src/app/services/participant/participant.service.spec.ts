// Import necessary modules for testing
import { Test, TestingModule } from '@nestjs/testing';
import { ParticipantService } from './participant.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SitePartics } from '../../entities/sitePartics.entity';
import { SiteParticsDto } from '../../dto/sitePartics.dto';
import { plainToInstance } from 'class-transformer';
import { v4 } from 'uuid';
import { LoggerService } from '../../logger/logger.service';
import { UserTypeEum } from '../../common/userType';
import { SnapshotsService } from '../snapshot/snapshot.service';

// Mock SitePartics entity and its Repository
jest.mock('../../entities/sitePartics.entity');
jest.mock('../snapshot/snapshot.service');
describe('ParticipantService', () => {
  let service: ParticipantService;
  let snapshotService: SnapshotsService;
  let siteParticsRepository: Repository<SitePartics>;
  let sitesLogger: LoggerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParticipantService,
        LoggerService,
        SnapshotsService,
        {
          provide: getRepositoryToken(SitePartics),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<ParticipantService>(ParticipantService);
    snapshotService = module.get<SnapshotsService>(SnapshotsService);
    sitesLogger = module.get<LoggerService>(LoggerService);
    siteParticsRepository = module.get<Repository<SitePartics>>(
      getRepositoryToken(SitePartics),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Test case for getSiteParticipantsBySiteId method
  describe('getSiteParticipantsBySiteId', () => {
    it('should return site participants', async () => {
      const siteId = 'site123';
      const mockSitePartics = [
        {
          id: '1',
          siteId: 'site123',
          psnorgId: 'org1',
          effectiveDate: new Date('2023-01-01T00:00:00.000Z'),
          endDate: null,
          note: 'Note 1',
          srAction: 'public',
          psnorg: {
            id: 'org1',
            displayName: 'Organization 1',
            organizationName: 'Organization 1',
            location: null,
            sisAddresses: [
              {
                id: '1',
                effectiveDate: new Date('2020-01-01T00:00:00.000Z'),
                terminationDate: null,
                addrLine_1: '200 MAIN ST',
                city: 'BURNABY',
                provState: 'BC',
                postalCode: 'V5H 0C6',
              },
            ],
          },
          siteParticRoles: [
            {
              id: 'role-1',
              prCode: 'EC',
              srAction: 'public',
              prCode2: {
                description: 'ENVIRONMENTAL CONSULTANT/CONTRACTOR',
              },
            },
            {
              id: 'role-2',
              prCode: 'DOC',
              srAction: null,
              prCode2: {
                description: 'DOCUMENT PARTICIPANT (DO NOT USE)',
              },
            },
          ],
        },
      ];

      jest
        .spyOn(siteParticsRepository, 'find')
        .mockResolvedValueOnce(mockSitePartics as SitePartics[]);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      const result = await service.getSiteParticipantsBySiteId(
        siteId,
        false,
        user,
      );

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        displayName: 'Organization 1',
        organizationName: 'Organization 1',
        location: '200 MAIN ST, BURNABY, BC V5H 0C6',
        prCode: 'EC',
        description: 'ENVIRONMENTAL CONSULTANT/CONTRACTOR',
        srValue: true,
      });
      expect(result[1]).toMatchObject({
        prCode: 'DOC',
        description: 'DOCUMENT PARTICIPANT (DO NOT USE)',
        srValue: false,
      });
    });

    it('should throw an error when repository find fails', async () => {
      const siteId = 'site123';
      const error = new Error(
        `Failed to retrieve site participants by siteId: ${siteId}`,
      );
      jest.spyOn(siteParticsRepository, 'find').mockRejectedValueOnce(error);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      await expect(
        service.getSiteParticipantsBySiteId(siteId, false, user),
      ).rejects.toThrowError(
        `Failed to retrieve site participants by siteId: ${siteId}`,
      );
    });
  });
});
