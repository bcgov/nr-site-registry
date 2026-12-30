import { Test } from '@nestjs/testing';
import { LandHistoryService } from './landHistory.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LandHistories } from '../../entities/landHistories.entity';
import { In } from 'typeorm';
import { LandHistoriesInputDTO } from '../../dto/landHistoriesInput.dto';
import { TransactionManagerService } from '../transactionManager/transactionManager.service';
import { REQUEST } from '@nestjs/core';
import { LoggerService } from '../../logger/logger.service';
import { SnapshotsService } from '../snapshot/snapshot.service';

describe('LandHistoryService', () => {
  let landHistoryService: LandHistoryService;
  let loggerServive: LoggerService;
  let snapshotService: SnapshotsService;

  let entityManagerMock: {
    save: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };
  const mockUser = { name: 'mock user' };
  const whereMock = jest.fn().mockReturnThis();

  beforeEach(async () => {
    entityManagerMock = {
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        LandHistoryService,
        {
          provide: getRepositoryToken(LandHistories),
          useValue: {
            createQueryBuilder: jest.fn(() => ({
              innerJoinAndSelect: jest.fn().mockReturnThis(),
              where: whereMock,
              orderBy: jest.fn().mockReturnThis(),
              getMany: jest.fn().mockReturnValue([]),
              andWhere: jest.fn().mockReturnThis(),
            })),
          },
        },
        {
          provide: TransactionManagerService,
          useValue: {
            getEntityManager: jest.fn(() => ({
              transaction: jest.fn((transactionCallback) => {
                transactionCallback(entityManagerMock);
              }),
            })),
          },
        },
        {
          provide: SnapshotsService,
          useValue: {
            getMostRecentSnapshot: jest.fn(),
          },
        },
        {
          provide: REQUEST,
          useValue: { req: { user: mockUser } },
        },
        LoggerService,
      ],
    }).compile();

    landHistoryService = moduleRef.get<LandHistoryService>(LandHistoryService);
    loggerServive = moduleRef.get<LoggerService>(LoggerService);
    snapshotService = moduleRef.get<SnapshotsService>(SnapshotsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(landHistoryService).toBeDefined();
  });

  describe('getLandHistoriesForSite', () => {
    it('should call LandHistories repository with correct data', async () => {
      const siteId = 'site123';
      const showPending = false;
      const idirUser = { identity_provider: 'idir', sub: 'idir-user-1' };
      await landHistoryService.getLandHistoriesForSite(
        siteId,
        '',
        'ASC',
        showPending,
        idirUser,
      );

      expect(whereMock).toHaveBeenCalledWith('site_id = :siteId', {
        siteId,
      });
    });

    it('should return snapshot landHistories for external user with a valid snapshot', async () => {
      const siteId = 'site123';
      const externalUser = {
        identity_provider: 'bceidbusiness',
        sub: 'ext-user-1',
      };
      const mockLandHistories = [{ ...new LandHistories() }];
      jest
        .spyOn(snapshotService, 'getMostRecentSnapshot')
        .mockResolvedValueOnce({
          snapshotData: { landHistories: mockLandHistories },
        } as any);

      const result = await landHistoryService.getLandHistoriesForSite(
        siteId,
        '',
        'ASC',
        false,
        externalUser,
      );

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(
        expect.objectContaining({
          guid: expect.any(String),
          srValue: false,
        }),
      );
      expect(snapshotService.getMostRecentSnapshot).toHaveBeenCalledWith(
        siteId,
        externalUser.sub,
      );
    });

    it('should return [] for external user with no snapshot', async () => {
      const siteId = 'site123';
      const externalUser = {
        identity_provider: 'bceidbusiness',
        sub: 'ext-user-2',
      };
      jest
        .spyOn(snapshotService, 'getMostRecentSnapshot')
        .mockResolvedValueOnce(null);

      const result = await landHistoryService.getLandHistoriesForSite(
        siteId,
        '',
        'ASC',
        false,
        externalUser,
      );

      expect(result).toEqual([]);
    });

    it('should return [] for external user with missing sub', async () => {
      const siteId = 'site123';
      const externalUser = { identity_provider: 'bceidbusiness' };

      const result = await landHistoryService.getLandHistoriesForSite(
        siteId,
        '',
        'ASC',
        false,
        externalUser,
      );

      expect(result).toEqual([]);
    });
  });

  describe('updateLandHistoriesForSite', () => {
    it('should handle additions', async () => {
      const siteId = 'site123';
      const landUseCode = 'newCode';
      const note = 'New note';
      const landHistoriesInput: LandHistoriesInputDTO[] = [
        {
          landUseCode,
          note,
          shouldDelete: false,
          originalLandUseCode: null,
          srAction: '',
          userAction: '',
          apiAction: '',
          srValue: true,
        },
      ];

      await landHistoryService.updateLandHistoriesForSite(
        siteId,
        landHistoriesInput,
        mockUser,
      );

      expect(entityManagerMock.save).toHaveBeenCalledWith(
        LandHistories,
        expect.arrayContaining([
          expect.objectContaining({
            lutCode: landUseCode,
            note,
            siteId,
            whoCreated: mockUser.name,
            whenCreated: expect.any(Date),
          }),
        ]),
      );
    });

    it('should handle updates', async () => {
      const siteId = 'site123';
      const landUseCode = 'updatedCode';
      const note = 'Updated note';
      const originalLandUseCode = 'originalCode';
      const landHistoriesInput: LandHistoriesInputDTO[] = [
        {
          landUseCode,
          note,
          shouldDelete: false,
          originalLandUseCode,
          srAction: '',
          userAction: '',
          apiAction: '',
          srValue: true,
        },
      ];

      await landHistoryService.updateLandHistoriesForSite(
        siteId,
        landHistoriesInput,
        mockUser,
      );

      expect(entityManagerMock.update).toHaveBeenCalledWith(
        LandHistories,
        { lutCode: originalLandUseCode, siteId },
        expect.objectContaining({
          lutCode: landUseCode,
          note,
          whoUpdated: mockUser.name,
          whenUpdated: expect.any(Date),
        }),
      );
    });

    it('should handle deletes', async () => {
      const siteId = 'site123';
      const originalLandUseCode = 'originalCode';
      const landHistoriesInput: LandHistoriesInputDTO[] = [
        {
          landUseCode: null,
          note: null,
          shouldDelete: true,
          originalLandUseCode,
          srAction: '',
          userAction: '',
          apiAction: '',
          srValue: true,
        },
      ];

      await landHistoryService.updateLandHistoriesForSite(
        siteId,
        landHistoriesInput,
        mockUser,
      );

      expect(entityManagerMock.delete).toHaveBeenCalledWith(LandHistories, {
        siteId,
        lutCode: In([originalLandUseCode]),
      });
    });
  });
});
