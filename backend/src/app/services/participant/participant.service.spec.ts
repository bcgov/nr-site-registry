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
          effectiveDate: new Date('2023-01-01'),
          endDate: null,
          note: 'Note 1',
          psnorg: {
            id: 'org1',
            displayName: 'Organization 1',
          },
          siteParticRoles: [
            {
              prCode: 'PR001',
              prCode2: {
                description: 'Role 1 Description',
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

      const expectedTransformedObjects = mockSitePartics.flatMap((item) =>
        item.siteParticRoles.map((role) => ({
          guid: v4(),
          id: item.id,
          psnorgId: item.psnorgId,
          effectiveDate: item.effectiveDate,
          endDate: null,
          note: item.note?.trim() || null,
          displayName: item.psnorg.displayName,
          prCode: role.prCode,
          description: role.prCode2.description,
        })),
      );
      const sitePartics = plainToInstance(
        SiteParticsDto,
        expectedTransformedObjects,
      );

      expect(result[0].displayName).toEqual(sitePartics[0].displayName);
    });

    it('returns one participant when a participant has multiple roles', async () => {
      const siteId = '36';
      const mockSitePartics = [
        {
          id: '457',
          siteId: '36',
          psnorgId: 'org1',
          effectiveDate: new Date('1996-08-02'),
          endDate: null,
          note: '',
          srAction: 'public',
          psnorg: {
            id: 'org1',
            displayName: 'WESTFAIR PROPERTIES LIMITED',
          },
          siteParticRoles: [
            {
              id: 'role-1',
              prCode: 'NOTREC',
              srAction: 'public',
              prCode2: {
                description: 'NOTICE RECIPIENT',
              },
            },
            {
              id: 'role-2',
              prCode: 'POWNR',
              srAction: 'public',
              prCode2: {
                description: 'PROPERTY OWNER',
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

      expect(result).toHaveLength(1);
      expect(result[0].id).toEqual('457');
      expect(result[0].displayName).toEqual('WESTFAIR PROPERTIES LIMITED');
      expect(result[0].roles).toHaveLength(2);
      expect(result[0].roles.map((role) => role.prCode)).toEqual([
        'NOTREC',
        'POWNR',
      ]);
      expect(result[0].roleDescriptions).toEqual(
        'NOTICE RECIPIENT, PROPERTY OWNER',
      );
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
