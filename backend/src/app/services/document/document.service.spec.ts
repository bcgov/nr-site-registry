import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentService } from './document.service';
import { SiteDocs } from '../../entities/siteDocs.entity';
import { sampleSites } from '../../mockData/site.mockData';
import { PeopleOrgs } from '../../entities/peopleOrgs.entity';
import { LoggerService } from '../../logger/logger.service';
import { SnapshotsService } from '../snapshot/snapshot.service';
import { UserTypeEum } from '../../common/userType';

jest.mock('../snapshot/snapshot.service');
describe('DocumentService', () => {
  let service: DocumentService;
  let snapshotService: SnapshotsService;
  let siteDocsRepository: Repository<SiteDocs>;
  let sitesLogger: LoggerService;

  const buildPeopleOrg = (overrides: Partial<PeopleOrgs> = {}): PeopleOrgs => ({
    id: 'org1',
    organizationName: 'Organization 1',
    displayName: 'Participant 1',
    entityType: 'ORG',
    location: null,
    bcerCode: 'bcerCode',
    contactName: 'contactName',
    mailUserid: 'mailUserid',
    lastName: null,
    firstName: null,
    middleName: null,
    whoCreated: 'whoCreated',
    whoUpdated: null,
    whenCreated: new Date(),
    whenUpdated: null,
    endDate: null,
    eventPartics: [],
    mailouts: [],
    bcerCode2: null,
    sisAddresses: [
      {
        id: '10',
        psnorgId: 'org1',
        effectiveDate: new Date('2020-01-01T00:00:00.000Z'),
        terminationDate: null,
        addrType: 'MAILING',
        addrLine_1: '100 MAIN ST',
        addrLine_2: null,
        addrLine_3: null,
        addrLine_4: null,
        city: 'VANCOUVER',
        provState: 'BC',
        country: 'CA',
        postalCode: 'V6B 1A1',
      } as any,
    ],
    siteCrownLandContaminateds: [],
    siteDocPartics: [],
    sitePartics: [],
    siteStaffs: [],
    ...overrides,
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentService,
        LoggerService,
        SnapshotsService,
        {
          provide: getRepositoryToken(SiteDocs),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<DocumentService>(DocumentService);
    snapshotService = module.get<SnapshotsService>(SnapshotsService);
    sitesLogger = module.get<LoggerService>(LoggerService);
    siteDocsRepository = module.get<Repository<SiteDocs>>(
      getRepositoryToken(SiteDocs),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getSiteDocumentsBySiteId', () => {
    it('should return transformed documents with author and participant roles intact', async () => {
      const siteId = 'site1';
      const authorOrg = buildPeopleOrg({
        id: '5342',
        displayName: 'AMOCO CANADA PETROLEUM COMPANY LTD. (CALGARY, ALBERTA)',
        organizationName: 'AMOCO CANADA PETROLEUM COMPANY LTD.',
      });
      const reviewerOrg = buildPeopleOrg({
        id: '4695',
        displayName: 'JOHNSON, DAVE',
        organizationName: null,
        entityType: 'EMP',
      });
      const mockSiteDocs: SiteDocs[] = [
        {
          id: '5124',
          siteId: '2453',
          title: 'AMOCO GUIDELINES',
          note: '',
          submissionDate: new Date('1991-03-28T00:00:00.000Z'),
          documentDate: new Date('1991-03-01T00:00:00.000Z'),
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          rwmNoteFlag: null,
          userAction: '',
          srAction: 'public',
          bucketId: '1',
          objectId: '1',
          whenDeleted: null,
          whoDeleted: null,
          siteDocPartics: [
            {
              id: '15163',
              sdocId: '5124',
              spId: 'sp2',
              psnorgId: '4695',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 50,
              dprCode: 'REV',
              dprCode2: { code: 'REV', description: 'REVIEWER' } as any,
              psnorg: reviewerOrg,
              sdoc: null,
              userAction: '',
              srAction: 'public',
              whenDeleted: null,
              whoDeleted: null,
            },
            {
              id: '15162',
              sdocId: '5124',
              spId: 'sp1',
              psnorgId: '5342',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 50,
              dprCode: 'ATH',
              dprCode2: { code: 'ATH', description: 'AUTHOR' } as any,
              psnorg: authorOrg,
              sdoc: null,
              userAction: '',
              srAction: 'public',
              whenDeleted: null,
              whoDeleted: null,
            },
          ],
          site: sampleSites[0],
        },
      ];
      jest
        .spyOn(siteDocsRepository, 'find')
        .mockResolvedValueOnce(mockSiteDocs);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      const result = await service.getSiteDocumentsBySiteId(
        siteId,
        false,
        user,
      );

      expect(result).toHaveLength(1);
      expect(result[0].id).toEqual('5124');
      expect(result[0].psnorgId).toEqual('5342');
      expect(result[0].displayName).toEqual(
        'AMOCO CANADA PETROLEUM COMPANY LTD. (CALGARY, ALBERTA)',
      );
      expect(result[0].dprCode).toEqual('ATH');
      expect(result[0].roleDescription).toEqual('AUTHOR');
      expect(result[0].documentParticipants).toHaveLength(2);
      expect(result[0].documentParticipants[0]).toMatchObject({
        docParticId: '15162',
        dprCode: 'ATH',
        roleDescription: 'AUTHOR',
        displayName: 'AMOCO CANADA PETROLEUM COMPANY LTD. (CALGARY, ALBERTA)',
        location: '100 MAIN ST, VANCOUVER, BC V6B 1A1',
      });
      expect(result[0].documentParticipants[1]).toMatchObject({
        docParticId: '15163',
        dprCode: 'REV',
        roleDescription: 'REVIEWER',
        displayName: 'JOHNSON, DAVE',
      });
    });

    it('does not classify reviewers or recipients as authors when a document has no author', async () => {
      const recipientOrg = buildPeopleOrg({
        id: '23272',
        displayName: 'MINISTRY OF TRANSPORTATION',
        organizationName: 'MINISTRY OF TRANSPORTATION',
      });
      const mockSiteDocs: SiteDocs[] = [
        {
          id: '44993',
          siteId: '14000',
          title: 'ANNUAL REPORT',
          note: '',
          submissionDate: null,
          documentDate: new Date('2023-04-03T00:00:00.000Z'),
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          rwmNoteFlag: null,
          userAction: '',
          srAction: 'public',
          bucketId: null,
          objectId: null,
          whenDeleted: null,
          whoDeleted: null,
          siteDocPartics: [
            {
              id: '71916',
              sdocId: '44993',
              spId: 'sp1',
              psnorgId: '23272',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 50,
              dprCode: 'REC',
              dprCode2: { code: 'REC', description: 'RECIPIENT' } as any,
              psnorg: recipientOrg,
              sdoc: null,
              userAction: '',
              srAction: 'public',
              whenDeleted: null,
              whoDeleted: null,
            },
          ],
          site: sampleSites[0],
        },
      ];
      jest
        .spyOn(siteDocsRepository, 'find')
        .mockResolvedValueOnce(mockSiteDocs);

      const result = await service.getSiteDocumentsBySiteId('14000', false, {
        identity_provider: UserTypeEum.IDIR,
      });

      expect(result).toHaveLength(1);
      expect(result[0].displayName).toBe('');
      expect(result[0].psnorgId).toBe('');
      expect(result[0].dprCode).toBeNull();
      expect(result[0].submissionDate).toBeNull();
      expect(result[0].documentDate).toBe('2023-04-03T00:00:00.000Z');
      expect(result[0].documentParticipants).toHaveLength(1);
      expect(result[0].documentParticipants[0]).toMatchObject({
        dprCode: 'REC',
        roleDescription: 'RECIPIENT',
        displayName: 'MINISTRY OF TRANSPORTATION',
      });
    });

    it('keeps a stable participant order when two authors share the same role', async () => {
      const mockSiteDocs: SiteDocs[] = [
        {
          id: '200',
          siteId: '36',
          title: 'TWO AUTHORS',
          note: '',
          submissionDate: null,
          documentDate: null,
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          rwmNoteFlag: null,
          userAction: '',
          srAction: 'public',
          bucketId: null,
          objectId: null,
          whenDeleted: null,
          whoDeleted: null,
          siteDocPartics: [
            {
              id: '30',
              sdocId: '200',
              spId: 'sp1',
              psnorgId: '2',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 50,
              dprCode: 'ATH',
              dprCode2: { code: 'ATH', description: 'AUTHOR' } as any,
              psnorg: buildPeopleOrg({ id: '2', displayName: 'AUTHOR TWO' }),
              sdoc: null,
              userAction: '',
              srAction: 'public',
              whenDeleted: null,
              whoDeleted: null,
            },
            {
              id: '20',
              sdocId: '200',
              spId: 'sp2',
              psnorgId: '1',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 50,
              dprCode: 'ATH',
              dprCode2: { code: 'ATH', description: 'AUTHOR' } as any,
              psnorg: buildPeopleOrg({ id: '1', displayName: 'AUTHOR ONE' }),
              sdoc: null,
              userAction: '',
              srAction: 'public',
              whenDeleted: null,
              whoDeleted: null,
            },
          ],
          site: sampleSites[0],
        },
      ];
      jest
        .spyOn(siteDocsRepository, 'find')
        .mockResolvedValueOnce(mockSiteDocs);

      const result = await service.getSiteDocumentsBySiteId('36', false, {
        identity_provider: UserTypeEum.IDIR,
      });

      expect(result[0].documentParticipants.map((p) => p.docParticId)).toEqual([
        '20',
        '30',
      ]);
    });

    it('sorts co-authors ahead of other roles and falls back when lookup fields are missing', async () => {
      const mockSiteDocs: SiteDocs[] = [
        {
          id: '93',
          siteId: '36',
          title: 'OIL TANK INVESTIGATION',
          note: '',
          submissionDate: new Date('1996-08-02T00:00:00.000Z'),
          documentDate: null,
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 50,
          rwmNoteFlag: null,
          userAction: '',
          srAction: 'public',
          bucketId: null,
          objectId: null,
          whenDeleted: null,
          whoDeleted: null,
          siteDocPartics: [
            {
              id: '12',
              sdocId: '93',
              spId: 'sp1',
              psnorgId: '2',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 50,
              dprCode: 'CATH',
              dprCode2: null,
              psnorg: null,
              sdoc: null,
              userAction: '',
              srAction: 'public',
              whenDeleted: null,
              whoDeleted: null,
            },
            {
              id: '11',
              sdocId: '93',
              spId: 'sp2',
              psnorgId: '1',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 50,
              dprCode: '  ',
              dprCode2: { code: '', description: '  ' } as any,
              psnorg: buildPeopleOrg({
                displayName: '  ',
                organizationName: '  ',
              }),
              sdoc: null,
              userAction: '',
              srAction: 'public',
              whenDeleted: null,
              whoDeleted: null,
            },
          ],
          site: sampleSites[0],
        },
      ];
      jest
        .spyOn(siteDocsRepository, 'find')
        .mockResolvedValueOnce(mockSiteDocs);

      const result = await service.getSiteDocumentsBySiteId('36', false, {
        identity_provider: UserTypeEum.IDIR,
      });

      expect(result[0].dprCode).toEqual('CATH');
      expect(result[0].documentParticipants[0]).toMatchObject({
        docParticId: '12',
        dprCode: 'CATH',
        roleDescription: 'CATH',
        displayName: '',
      });
      expect(result[0].documentParticipants[1]).toMatchObject({
        docParticId: '11',
        dprCode: '',
        displayName: '',
        organizationName: '',
      });
    });

    it('should return empty array when siteId does not exist', async () => {
      const siteId = 'nonExistentSite';
      jest.spyOn(siteDocsRepository, 'find').mockResolvedValueOnce([]);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      const result = await service.getSiteDocumentsBySiteId(
        siteId,
        false,
        user,
      );

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBeTruthy();
      expect(result.length).toBe(0);
    });

    it('should throw an error when repository throws an error', async () => {
      const siteId = 'site1';
      const mockError = new Error(
        `Failed to retrieve site documents by site ID: ${siteId}`,
      );
      jest.spyOn(siteDocsRepository, 'find').mockRejectedValueOnce(mockError);
      const user = {
        identity_provider: UserTypeEum.IDIR,
      };
      await expect(
        service.getSiteDocumentsBySiteId(siteId, false, user),
      ).rejects.toThrow(mockError);
    });
  });
});
