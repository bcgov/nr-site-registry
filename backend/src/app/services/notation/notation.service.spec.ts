// Import necessary modules for testing
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotationService } from './notation.service';
import { Events } from '../../entities/events.entity';
import { EventPartics } from '../../entities/eventPartics.entity';
import { ConditionsText } from '../../entities/conditionsText.entity';
import { LoggerService } from '../../logger/logger.service';
import { UserTypeEum } from '../../common/userType';
import { SnapshotsService } from '../snapshot/snapshot.service';

jest.mock('../snapshot/snapshot.service');
describe('NotationService', () => {
  let service: NotationService;
  let snapshotService: SnapshotsService;
  let notationRepository: Repository<Events>;
  let notationParticRepository: Repository<EventPartics>;
  let conditionsTextRepository: Repository<ConditionsText>;
  let sitesLogger: LoggerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotationService,
        LoggerService,
        SnapshotsService,
        {
          provide: getRepositoryToken(Events),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(EventPartics),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(ConditionsText),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<NotationService>(NotationService);
    snapshotService = module.get<SnapshotsService>(SnapshotsService);
    sitesLogger = module.get<LoggerService>(LoggerService);
    notationRepository = module.get<Repository<Events>>(
      getRepositoryToken(Events),
    );
    notationParticRepository = module.get<Repository<EventPartics>>(
      getRepositoryToken(EventPartics),
    );
    conditionsTextRepository = module.get<Repository<ConditionsText>>(
      getRepositoryToken(ConditionsText),
    );
    jest.spyOn(conditionsTextRepository, 'find').mockResolvedValue([]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getSiteNotationBySiteId', () => {
    it('should return transformed notations when siteId exists', async () => {
      const siteId = 'site1';
      const mockEvents: Events[] = [
        {
          id: '1',
          siteId: 'site1',
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'ETYP01',
          psnorgId: 'PSNORG01',
          spId: 'SP01',
          requiredAction: 'Complete task X',
          note: 'This is a note about the event.',
          regionAppFlag: 'Y',
          regionUserid: 'user123',
          regionDate: new Date(),
          whoCreated: 'creator123',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: 0,
          rwmApprovalDate: new Date(),
          eclsCode: 'ECLS01',
          requirementDueDate: new Date(),
          requirementReceivedDate: new Date(),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: 'pending',
          srAction: 'pending',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [
            {
              id: '1',
              spId: '1',
              eventId: '1',
              eprCode: 'EPR001',
              psnorgId: 'PSNORG001',
              eprCode2: null,
              event: null,
              rwmFlag: 1,
              whenUpdated: new Date(),
              whoCreated: '',
              whoUpdated: '',
              psnorg: {
                id: 'PSNORG001',
                organizationName: 'Organization A',
                displayName: 'Participant 1',
                entityType: 'Type A',
                location: 'Location A',
                bcerCode: 'BCER001',
                contactName: 'John Doe',
                mailUserid: 'john.doe@example.com',
                lastName: 'Doe',
                firstName: 'John',
                middleName: 'Middle',
                whoCreated: 'creator123',
                whenCreated: new Date(),
                whenUpdated: null,
                endDate: null,
                whoUpdated: '',
                eventPartics: null,
                mailouts: null,
                sisAddresses: null,
                siteCrownLandContaminateds: null,
                siteDocPartics: null,
                sitePartics: null,
                siteStaffs: null,
                bcerCode2: null,
              },
              whenCreated: new Date(),
              userAction: 'pending',
              srAction: 'pending',
            },
          ],
        },
      ];
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest
        .spyOn(notationParticRepository, 'find')
        .mockResolvedValueOnce(mockEvents[0].eventPartics);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      const result = await service.getSiteNotationBySiteId(siteId, false, user);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBeTruthy();
      expect(result.length).toBe(1);
      expect(result[0].id).toEqual(mockEvents[0].id);
      expect(result[0].siteId).toEqual(mockEvents[0].siteId);
      expect(result[0].notationParticipant).toHaveLength(1);
      expect(result[0].notationParticipant[0].eventParticId).toEqual(
        mockEvents[0].eventPartics[0].id,
      );
    });

    it('should return empty array when siteId does not exist', async () => {
      const siteId = 'nonExistentSite';
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce([]);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      const result = await service.getSiteNotationBySiteId(siteId, false, user);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBeTruthy();
      expect(result.length).toBe(0);
    });

    it('should throw an error when repository throws an error', async () => {
      const siteId = 'site1';
      const mockError = new Error(
        `Failed to retrieve site notations by site ID: ${siteId}`,
      );
      jest.spyOn(notationRepository, 'find').mockRejectedValueOnce(mockError);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      await expect(
        service.getSiteNotationBySiteId(siteId, false, user),
      ).rejects.toThrow(mockError);
    });

    it('should return transformed notations for multiple events', async () => {
      const siteId = 'site1';
      const mockEvents: Events[] = [
        {
          id: '1',
          siteId: 'site1',
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'ETYP01',
          psnorgId: 'PSNORG01',
          spId: 'SP01',
          requiredAction: 'Complete task X',
          note: 'This is a note about the event.',
          regionAppFlag: 'Y',
          regionUserid: 'user123',
          regionDate: new Date(),
          whoCreated: 'creator123',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: 0,
          rwmApprovalDate: new Date(),
          eclsCode: 'ECLS01',
          requirementDueDate: new Date(),
          requirementReceivedDate: new Date(),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: 'pending',
          srAction: 'pending',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [
            {
              id: '1',
              spId: '1',
              eventId: '1',
              eprCode: 'EPR001',
              psnorgId: 'PSNORG001',
              eprCode2: null,
              event: null,
              rwmFlag: 1,
              whenUpdated: new Date(),
              whoCreated: '',
              whoUpdated: '',
              psnorg: {
                id: 'PSNORG001',
                organizationName: 'Organization A',
                displayName: 'Participant 1',
                entityType: 'Type A',
                location: 'Location A',
                bcerCode: 'BCER001',
                contactName: 'John Doe',
                mailUserid: 'john.doe@example.com',
                lastName: 'Doe',
                firstName: 'John',
                middleName: 'Middle',
                whoCreated: 'creator123',
                whenCreated: new Date(),
                whenUpdated: null,
                endDate: null,
                whoUpdated: '',
                eventPartics: null,
                mailouts: null,
                sisAddresses: null,
                siteCrownLandContaminateds: null,
                siteDocPartics: null,
                sitePartics: null,
                siteStaffs: null,
                bcerCode2: null,
              },
              whenCreated: new Date(),
              userAction: 'pending',
              srAction: 'pending',
            },
          ],
        },
        {
          id: '2',
          siteId: 'site1',
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'ETYP02',
          psnorgId: 'PSNORG02',
          spId: 'SP02',
          requiredAction: 'Complete task Y',
          note: 'Another note about the event.',
          regionAppFlag: 'Y',
          regionUserid: 'user456',
          regionDate: new Date(),
          whoCreated: 'creator456',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: 0,
          rwmApprovalDate: new Date(),
          eclsCode: 'ECLS02',
          requirementDueDate: new Date(),
          requirementReceivedDate: new Date(),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: 'pending',
          srAction: 'pending',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
      ];
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest
        .spyOn(notationParticRepository, 'find')
        .mockResolvedValueOnce(mockEvents[0].eventPartics);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      const result = await service.getSiteNotationBySiteId(siteId, false, user);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBeTruthy();
      expect(result.length).toBe(2); // Ensure both events are returned
      expect(result[0].id).toEqual(mockEvents[0].id);
      expect(result[1].id).toEqual('2');
    });

    it('should return empty array when no events are found for siteId', async () => {
      const siteId = 'site_without_events';
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce([]);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      const result = await service.getSiteNotationBySiteId(siteId, false, user);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBeTruthy();
      expect(result.length).toBe(0);
    });

    it('should transform and validate event data correctly', async () => {
      const siteId = '1';
      const mockEvents: Events[] = [
        {
          id: '1',
          siteId: '1',
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'ETYP01',
          psnorgId: 'PSNORG01',
          spId: 'SP01',
          requiredAction: 'Complete task X',
          note: 'This is a note about the event.',
          regionAppFlag: 'Y',
          regionUserid: 'user123',
          regionDate: new Date(),
          whoCreated: 'creator123',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: 0,
          rwmApprovalDate: new Date(),
          eclsCode: 'ECLS01',
          requirementDueDate: new Date(),
          requirementReceivedDate: new Date(),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: 'pending',
          srAction: 'pending',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [
            {
              id: '1',
              spId: '1',
              eventId: '1',
              eprCode: 'EPR001',
              psnorgId: 'PSNORG001',
              eprCode2: null,
              event: null,
              rwmFlag: 1,
              whenUpdated: new Date(),
              whoCreated: '',
              whoUpdated: '',
              psnorg: {
                id: 'PSNORG001',
                organizationName: 'Organization A',
                displayName: 'Participant 1',
                entityType: 'Type A',
                location: 'Location A',
                bcerCode: 'BCER001',
                contactName: 'John Doe',
                mailUserid: 'john.doe@example.com',
                lastName: 'Doe',
                firstName: 'John',
                middleName: 'Middle',
                whoCreated: 'creator123',
                whenCreated: new Date(),
                whenUpdated: null,
                endDate: null,
                whoUpdated: '',
                eventPartics: null,
                mailouts: null,
                sisAddresses: null,
                siteCrownLandContaminateds: null,
                siteDocPartics: null,
                sitePartics: null,
                siteStaffs: null,
                bcerCode2: null,
              },
              whenCreated: new Date(),
              userAction: 'pending',
              srAction: 'pending',
            },
          ],
        },
      ];
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest
        .spyOn(notationParticRepository, 'find')
        .mockResolvedValueOnce(mockEvents[0].eventPartics);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      const result = await service.getSiteNotationBySiteId(siteId, false, user);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBeTruthy();
      expect(result.length).toBe(1);

      // Validate individual fields
      expect(result[0].id).toEqual(mockEvents[0].id);
      expect(result[0].siteId).toEqual(mockEvents[0].siteId);
      expect(result[0].notationParticipant).toHaveLength(1);
      expect(result[0].notationParticipant[0].eventParticId).toEqual(
        mockEvents[0].eventPartics[0].id,
      );
    });

    it('should throw an error when repository throws an error', async () => {
      const siteId = 'site1';
      const mockError = new Error(
        `Failed to retrieve site notations by site ID: ${siteId}`,
      );
      jest.spyOn(notationRepository, 'find').mockRejectedValueOnce(mockError);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      await expect(
        service.getSiteNotationBySiteId(siteId, false, user),
      ).rejects.toThrow(mockError);
    });

    it('should default includeDeleted to false when parameter is omitted', async () => {
      const siteId = 'site1';
      const user = { identity_provider: UserTypeEum.IDIR };

      const mockEvents: Events[] = [
        {
          id: '1',
          siteId: siteId,
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'ETYP01',
          psnorgId: 'PSNORG01',
          spId: 'SP01',
          requiredAction: 'Complete task',
          note: 'Test note',
          regionAppFlag: 'Y',
          regionUserid: 'user123',
          regionDate: new Date(),
          whoCreated: 'creator123',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: 0,
          rwmApprovalDate: new Date(),
          eclsCode: 'ECLS01',
          requirementDueDate: new Date(),
          requirementReceivedDate: new Date(),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: 'pending',
          srAction: 'pending',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
      ];

      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest.spyOn(notationParticRepository, 'find').mockResolvedValueOnce([]);

      await service.getSiteNotationBySiteId(siteId, false, user);

      expect(notationRepository.find).toHaveBeenCalledWith({
        where: { siteId, whenDeleted: null },
      });
    });

    it('should return both deleted and undeleted notations when includeDeleted is true', async () => {
      const siteId = 'site1';
      const user = { identity_provider: UserTypeEum.IDIR };

      const mockEvents: Events[] = [
        {
          id: '1',
          siteId: siteId,
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'ETYP01',
          psnorgId: 'PSNORG01',
          spId: 'SP01',
          requiredAction: 'Complete task',
          note: 'Test note',
          regionAppFlag: 'Y',
          regionUserid: 'user123',
          regionDate: new Date(),
          whoCreated: 'creator123',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: 0,
          rwmApprovalDate: new Date(),
          eclsCode: 'ECLS01',
          requirementDueDate: new Date(),
          requirementReceivedDate: new Date(),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: 'pending',
          srAction: 'pending',
          whoDeleted: 'user123',
          whenDeleted: new Date(),
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
        {
          id: '2',
          siteId: siteId,
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'ETYP02',
          psnorgId: 'PSNORG02',
          spId: 'SP02',
          requiredAction: 'Complete second task',
          note: 'Second test note',
          regionAppFlag: 'Y',
          regionUserid: 'user456',
          regionDate: new Date(),
          whoCreated: 'creator456',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: 0,
          rwmApprovalDate: new Date(),
          eclsCode: 'ECLS02',
          requirementDueDate: new Date(),
          requirementReceivedDate: new Date(),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: 'pending',
          srAction: 'pending',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
      ];

      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest.spyOn(notationParticRepository, 'find').mockResolvedValueOnce([]);

      const result = await service.getSiteNotationBySiteId(
        siteId,
        false,
        user,
        true,
      );

      expect(notationRepository.find).toHaveBeenCalledWith({
        where: { siteId },
      });
      expect(result).toHaveLength(2);
      expect(result.map((notation) => notation.id)).toEqual(
        expect.arrayContaining(['1', '2']),
      );
    });

    it('should return notations with pending srAction when showPending is true', async () => {
      const siteId = 'site1';
      const user = { identity_provider: UserTypeEum.IDIR };

      const mockEvents: Events[] = [
        {
          id: '1',
          siteId: siteId,
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'ETYP01',
          psnorgId: 'PSNORG01',
          spId: 'SP01',
          requiredAction: 'Complete task',
          note: 'Test note',
          regionAppFlag: 'Y',
          regionUserid: 'user123',
          regionDate: new Date(),
          whoCreated: 'creator123',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: 0,
          rwmApprovalDate: new Date(),
          eclsCode: 'ECLS01',
          requirementDueDate: new Date(),
          requirementReceivedDate: new Date(),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: 'pending',
          srAction: 'pending',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
      ];

      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest.spyOn(notationParticRepository, 'find').mockResolvedValueOnce([]);

      await service.getSiteNotationBySiteId(siteId, true, user, false);

      expect(notationRepository.find).toHaveBeenCalledWith({
        where: { siteId, srAction: 'pending' },
      });
    });

    it('returns conditions_text as requiredAction when a migrated notation has no required_action', async () => {
      const siteId = '19112';
      const mockEvents: Events[] = [
        {
          id: '119260',
          siteId,
          eventDate: new Date('2023-11-15T00:00:00.000Z'),
          completionDate: new Date('2023-11-15T00:00:00.000Z'),
          etypCode: 'RIAIP',
          psnorgId: '34364',
          spId: '187770',
          requiredAction: null,
          note: null,
          regionAppFlag: null,
          regionUserid: null,
          regionDate: null,
          whoCreated: 'JCOLEMAN',
          whoUpdated: 'ACRUMP',
          whenCreated: new Date('2025-01-30T00:00:00.000Z'),
          whenUpdated: new Date('2026-03-27T00:00:00.000Z'),
          rwmFlag: 50,
          rwmNoteFlag: 0,
          rwmApprovalDate: null,
          eclsCode: 'EMA',
          requirementDueDate: new Date('2025-02-15T00:00:00.000Z'),
          requirementReceivedDate: new Date('2025-01-09T00:00:00.000Z'),
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: null,
          srAction: 'public',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
      ];
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest.spyOn(notationParticRepository, 'find').mockResolvedValueOnce([]);
      jest.spyOn(conditionsTextRepository, 'find').mockResolvedValueOnce([
        {
          eventId: '119260',
          conditionsComment:
            'A STATEMENT SIGNED BY AN AP MUST BE SUBMITTED TO THE DIRECTOR EVERY YEAR WITHIN 90 DAYS OF THE ANNIVERSARY OF THE DATE OF ISSUANCE OF THIS AIP.',
          whoCreated: 'JCOLEMAN',
          whoUpdated: 'JEMORGAN',
          whenCreated: new Date('2025-01-30T00:00:00.000Z'),
          whenUpdated: new Date('2026-03-11T00:00:00.000Z'),
          rwmFlag: 50,
          event: null,
        },
      ]);

      const result = await service.getSiteNotationBySiteId(siteId, false, {
        identity_provider: UserTypeEum.IDIR,
      });

      expect(result).toHaveLength(1);
      expect(result[0].requiredAction).toBe(
        'A STATEMENT SIGNED BY AN AP MUST BE SUBMITTED TO THE DIRECTOR EVERY YEAR WITHIN 90 DAYS OF THE ANNIVERSARY OF THE DATE OF ISSUANCE OF THIS AIP.',
      );
      expect(result[0].requirementReceivedDate).toBe(
        '2025-01-09T00:00:00.000Z',
      );
    });

    it('falls back to required_action when a notation has no conditions_text', async () => {
      const mockEvents: Events[] = [
        {
          id: '1',
          siteId: 'site1',
          eventDate: new Date(),
          completionDate: new Date(),
          etypCode: 'CMI',
          psnorgId: '1',
          spId: '1',
          requiredAction: 'Complete task X',
          note: null,
          regionAppFlag: null,
          regionUserid: null,
          regionDate: null,
          whoCreated: 'creator',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          rwmNoteFlag: 0,
          rwmApprovalDate: null,
          eclsCode: 'ADM',
          requirementDueDate: null,
          requirementReceivedDate: null,
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: null,
          srAction: 'public',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
      ];
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest.spyOn(notationParticRepository, 'find').mockResolvedValueOnce([]);

      const result = await service.getSiteNotationBySiteId('site1', false, {
        identity_provider: UserTypeEum.IDIR,
      });

      expect(result[0].requiredAction).toBe('Complete task X');
      expect(result[0].requirementReceivedDate).toBeNull();
    });

    it('leaves requiredAction empty when neither conditions_text nor required_action is present', async () => {
      const mockEvents: Events[] = [
        {
          id: '114018',
          siteId: '19112',
          eventDate: new Date('2023-11-15T00:00:00.000Z'),
          completionDate: new Date('2023-11-15T00:00:00.000Z'),
          etypCode: 'EAIPI',
          psnorgId: '1',
          spId: '1',
          requiredAction: null,
          note: null,
          regionAppFlag: null,
          regionUserid: null,
          regionDate: null,
          whoCreated: 'RPRIETO',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          rwmNoteFlag: 0,
          rwmApprovalDate: null,
          eclsCode: 'EMA',
          requirementDueDate: null,
          requirementReceivedDate: null,
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: null,
          srAction: 'public',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
      ];
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest.spyOn(notationParticRepository, 'find').mockResolvedValueOnce([]);

      const result = await service.getSiteNotationBySiteId('19112', false, {
        identity_provider: UserTypeEum.IDIR,
      });

      expect(result[0].requiredAction).toBeNull();
    });

    it('returns the full conditions_text comment when it is longer than 500 characters', async () => {
      const longComment = `${'A'.repeat(500)} remaining required actions`;
      const mockEvents: Events[] = [
        {
          id: '107344',
          siteId: '25994',
          eventDate: new Date('2022-12-20T00:00:00.000Z'),
          completionDate: new Date('2022-12-20T00:00:00.000Z'),
          etypCode: 'RICOC',
          psnorgId: '1',
          spId: '1',
          requiredAction: null,
          note: null,
          regionAppFlag: null,
          regionUserid: null,
          regionDate: null,
          whoCreated: 'creator',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          rwmNoteFlag: 0,
          rwmApprovalDate: null,
          eclsCode: 'EMA',
          requirementDueDate: null,
          requirementReceivedDate: null,
          conditionsTexts: null,
          eventTypeCd: null,
          site: null,
          userAction: null,
          srAction: 'public',
          whoDeleted: null,
          whenDeleted: null,
          whoRestored: null,
          whenRestored: null,
          eventPartics: [],
        },
      ];
      jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
      jest.spyOn(notationParticRepository, 'find').mockResolvedValueOnce([]);
      jest.spyOn(conditionsTextRepository, 'find').mockResolvedValueOnce([
        {
          eventId: '107344',
          conditionsComment: longComment,
          whoCreated: 'creator',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          event: null,
        },
      ]);

      const result = await service.getSiteNotationBySiteId('25994', false, {
        identity_provider: UserTypeEum.IDIR,
      });

      expect(result[0].requiredAction).toBe(longComment);
      expect(result[0].requiredAction.length).toBeGreaterThan(500);
    });

    it.each([
      ['RIIR', 'EMA 54(3)(d) requirement'],
      ['RIAIP', 'Approval in Principle requirement'],
      ['RICOC', 'Certificate of Compliance requirement'],
      ['CMI', 'Case management required action'],
      ['SPAFI', 'DETAILED SITE INVESTIGATION.'],
      ['COCR', 'CERTIFICATE OF COMPLIANCE, NUMERICAL STANDARDS REQUESTED'],
    ])(
      'returns conditions_text required actions for notation type %s',
      async (etypCode, comment) => {
        const mockEvents: Events[] = [
          {
            id: '9001',
            siteId: '1172',
            eventDate: new Date('2015-11-06T00:00:00.000Z'),
            completionDate: new Date('2015-11-06T00:00:00.000Z'),
            etypCode,
            psnorgId: '1',
            spId: '1',
            requiredAction: null,
            note: null,
            regionAppFlag: null,
            regionUserid: null,
            regionDate: null,
            whoCreated: 'creator',
            whoUpdated: null,
            whenCreated: new Date(),
            whenUpdated: null,
            rwmFlag: 50,
            rwmNoteFlag: 0,
            rwmApprovalDate: null,
            eclsCode: 'EMA',
            requirementDueDate: null,
            requirementReceivedDate: null,
            conditionsTexts: null,
            eventTypeCd: null,
            site: null,
            userAction: null,
            srAction: 'public',
            whoDeleted: null,
            whenDeleted: null,
            whoRestored: null,
            whenRestored: null,
            eventPartics: [],
          },
        ];
        jest.spyOn(notationRepository, 'find').mockResolvedValueOnce(mockEvents);
        jest.spyOn(notationParticRepository, 'find').mockResolvedValueOnce([]);
        jest.spyOn(conditionsTextRepository, 'find').mockResolvedValueOnce([
          {
            eventId: '9001',
            conditionsComment: comment,
            whoCreated: 'creator',
            whoUpdated: null,
            whenCreated: new Date(),
            whenUpdated: null,
            rwmFlag: 50,
            event: null,
          },
        ]);

        const result = await service.getSiteNotationBySiteId('1172', false, {
          identity_provider: UserTypeEum.IDIR,
        });

        expect(result[0].requiredAction).toBe(comment);
      },
    );

    it('returns conditions_text required actions for snapshot notations', async () => {
      jest.spyOn(snapshotService, 'getMostRecentSnapshot').mockResolvedValue({
        snapshotData: {
          events: [
            {
              id: '79479',
              siteId: '1172',
              eventDate: new Date('2015-11-06T00:00:00.000Z'),
              completionDate: new Date('2015-11-06T00:00:00.000Z'),
              etypCode: 'RIIR',
              psnorgId: '1',
              requiredAction: null,
              note: null,
              eclsCode: 'EMA',
              requirementDueDate: new Date('2016-04-30T00:00:00.000Z'),
              requirementReceivedDate: null,
              srAction: 'public',
            },
          ],
          eventsParticipants: [],
        },
      } as any);
      jest.spyOn(conditionsTextRepository, 'find').mockResolvedValueOnce([
        {
          eventId: '79479',
          conditionsComment:
            'SUBMISSION OF INVESTIGATION/REMEDIATION UPDATES IS REQUIRED TWICE ANNUALLY UNTIL HIGH RISK CONDITIONS HAVE BEEN REMEDIATED.',
          whoCreated: 'LJERADE',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          event: null,
        },
      ]);

      const result = await service.getSiteNotationBySiteId('1172', false, {
        identity_provider: UserTypeEum.BCEID,
        sub: 'external-user',
      });

      expect(result[0].requiredAction).toBe(
        'SUBMISSION OF INVESTIGATION/REMEDIATION UPDATES IS REQUIRED TWICE ANNUALLY UNTIL HIGH RISK CONDITIONS HAVE BEEN REMEDIATED.',
      );
    });
  });
});
