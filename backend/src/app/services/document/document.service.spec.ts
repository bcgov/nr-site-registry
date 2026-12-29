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
    it('should return transformed documents when siteId exists', async () => {
      const siteId = 'site1';
      const mockPeopleOrgs: PeopleOrgs[] = [
        {
          id: 'org1',
          organizationName: 'Organization 1', // Adding organizationName
          displayName: 'Participant 1',
          entityType: 'entityType',
          location: 'location',
          bcerCode: 'bcerCode',
          contactName: 'contactName',
          mailUserid: 'mailUserid',
          lastName: 'lastName',
          firstName: 'firstName',
          middleName: 'middleName',
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          endDate: null, // Adjust as per your entity definition
          eventPartics: [], // Populate if needed
          mailouts: [], // Populate if needed
          bcerCode2: null, // Assuming BceRegionCd relationship is not included here
          sisAddresses: [], // Populate if needed
          siteCrownLandContaminateds: [], // Populate if needed
          siteDocPartics: [], // Populate if needed
          sitePartics: [], // Populate if needed
          siteStaffs: [], // Populate if needed
        },
      ];
      const mockSiteDocs: SiteDocs[] = [
        {
          id: '1',
          siteId: 'site1',
          title: 'Document 1',
          note: '',
          submissionDate: new Date(),
          documentDate: new Date(),
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: null,
          userAction: 'pending',
          srAction: 'pending',
          bucketId: '1',
          objectId: '1',
          whenDeleted: new Date(),
          whoDeleted: 'User',
          siteDocPartics: [
            {
              id: '1',
              sdocId: '1',
              spId: 'sp1',
              psnorgId: 'org1',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 1,
              dprCode: 'dpr1',
              dprCode2: null, // Assuming this relationship is already defined elsewhere
              psnorg: mockPeopleOrgs[0], // Assigning PeopleOrgs entity
              sdoc: null, // Assigning SiteDocs entity
              userAction: 'pending',
              srAction: 'pending',
              whenDeleted: new Date(),
              whoDeleted: 'User',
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

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBeTruthy();
      expect(result.length).toBe(1);
      expect(result[0].id).toEqual(mockSiteDocs[0].id);
      expect(result[0].siteId).toEqual(mockSiteDocs[0].siteId);
      expect(result[0].psnorgId).toEqual(
        mockSiteDocs[0].siteDocPartics[0].psnorgId,
      );
      expect(result[0].displayName).toEqual(
        mockSiteDocs[0].siteDocPartics[0].psnorg.displayName,
      );
    });

    it('returns one document when a document has multiple authors', async () => {
      const siteId = '36';
      const mockPeopleOrgs: PeopleOrgs[] = [
        {
          id: 'org1',
          organizationName: 'TECHNOLOGY RESOURCE INC',
          displayName: 'TECHNOLOGY RESOURCE INC',
          entityType: 'ORG',
          location: 'location',
          bcerCode: 'bcerCode',
          contactName: 'contactName',
          mailUserid: 'mailUserid',
          lastName: 'lastName',
          firstName: 'firstName',
          middleName: 'middleName',
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          endDate: null,
          eventPartics: [],
          mailouts: [],
          bcerCode2: null,
          sisAddresses: [],
          siteCrownLandContaminateds: [],
          siteDocPartics: [],
          sitePartics: [],
          siteStaffs: [],
        },
        {
          id: 'org2',
          organizationName: 'WESTFAIR PROPERTIES LIMITED',
          displayName: 'WESTFAIR PROPERTIES LIMITED',
          entityType: 'ORG',
          location: 'location',
          bcerCode: 'bcerCode',
          contactName: 'contactName',
          mailUserid: 'mailUserid',
          lastName: 'lastName',
          firstName: 'firstName',
          middleName: 'middleName',
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          endDate: null,
          eventPartics: [],
          mailouts: [],
          bcerCode2: null,
          sisAddresses: [],
          siteCrownLandContaminateds: [],
          siteDocPartics: [],
          sitePartics: [],
          siteStaffs: [],
        },
      ];
      const mockSiteDocs: SiteDocs[] = [
        {
          id: '93',
          siteId: '36',
          title:
            'SITE INVESTIGATION OF THE OIL TANK LEAK AT GRANDVIEW HIGHWAY SUPERSTORE DEVELOPMENT',
          note: '',
          submissionDate: new Date(),
          documentDate: new Date(),
          whoCreated: 'whoCreated',
          whoUpdated: null,
          whenCreated: new Date(),
          whenUpdated: null,
          rwmFlag: 1,
          rwmNoteFlag: null,
          userAction: 'pending',
          srAction: 'public',
          bucketId: '1',
          objectId: '1',
          whenDeleted: null,
          whoDeleted: null,
          siteDocPartics: [
            {
              id: '273',
              sdocId: '93',
              spId: 'sp1',
              psnorgId: 'org1',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 1,
              dprCode: 'ATH',
              dprCode2: null,
              psnorg: mockPeopleOrgs[0],
              sdoc: null,
              userAction: 'pending',
              srAction: 'public',
              whenDeleted: null,
              whoDeleted: null,
            },
            {
              id: '275',
              sdocId: '93',
              spId: 'sp2',
              psnorgId: 'org2',
              whoCreated: 'whoCreated',
              whoUpdated: null,
              whenCreated: new Date(),
              whenUpdated: null,
              rwmFlag: 1,
              dprCode: 'ATH',
              dprCode2: null,
              psnorg: mockPeopleOrgs[1],
              sdoc: null,
              userAction: 'pending',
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
      expect(result[0].id).toEqual('93');
      expect(result[0].authors).toHaveLength(2);
      expect(result[0].authors.map((author) => author.displayName)).toEqual([
        'TECHNOLOGY RESOURCE INC',
        'WESTFAIR PROPERTIES LIMITED',
      ]);
      expect(result[0].authors.map((author) => author.docParticId)).toEqual([
        '273',
        '275',
      ]);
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

  it('should transform and validate document data correctly', async () => {
    const siteId = 'site1';
    const mockPeopleOrgs: PeopleOrgs[] = [
      {
        id: 'org1',
        organizationName: 'Organization 1', // Adding organizationName
        displayName: 'Participant 1',
        entityType: 'entityType',
        location: 'location',
        bcerCode: 'bcerCode',
        contactName: 'contactName',
        mailUserid: 'mailUserid',
        lastName: 'lastName',
        firstName: 'firstName',
        middleName: 'middleName',
        whoCreated: 'whoCreated',
        whoUpdated: null,
        whenCreated: new Date(),
        whenUpdated: null,
        endDate: null, // Adjust as per your entity definition
        eventPartics: [], // Populate if needed
        mailouts: [], // Populate if needed
        bcerCode2: null, // Assuming BceRegionCd relationship is not included here
        sisAddresses: [], // Populate if needed
        siteCrownLandContaminateds: [], // Populate if needed
        siteDocPartics: [], // Populate if needed
        sitePartics: [], // Populate if needed
        siteStaffs: [], // Populate if needed
      },
    ];
    const mockSiteDocs: SiteDocs[] = [
      {
        id: '1',
        siteId: 'site1',
        title: 'Document 1',
        note: '',
        submissionDate: new Date(),
        documentDate: new Date(),
        whoCreated: 'whoCreated',
        whoUpdated: null,
        whenCreated: new Date(),
        whenUpdated: null,
        rwmFlag: 1,
        rwmNoteFlag: null,
        userAction: 'pending',
        srAction: 'pending',
        bucketId: '1',
        objectId: '1',
        whenDeleted: new Date(),
        whoDeleted: 'User',
        siteDocPartics: [
          {
            id: '1',
            sdocId: '1',
            spId: 'sp1',
            psnorgId: 'org1',
            whoCreated: 'whoCreated',
            whoUpdated: null,
            whenCreated: new Date(),
            whenUpdated: null,
            rwmFlag: 1,
            dprCode: 'dpr1',
            dprCode2: null, // Assuming this relationship is already defined elsewhere
            psnorg: mockPeopleOrgs[0], // Assigning PeopleOrgs entity
            sdoc: null, // Assigning SiteDocs entity
            srAction: 'pending',
            userAction: 'pending',
            whenDeleted: new Date(),
            whoDeleted: 'User',
          },
        ],
        site: sampleSites[0],
      },
    ];
    jest.spyOn(siteDocsRepository, 'find').mockResolvedValueOnce(mockSiteDocs);
    const user = {
      identity_provider: UserTypeEum.IDIR,
    };
    const result = await service.getSiteDocumentsBySiteId(siteId, false, user);

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBeTruthy();
    expect(result.length).toBe(1);

    // Validate individual fields
    expect(result[0].id).toEqual(mockSiteDocs[0].id);
    expect(result[0].siteId).toEqual(mockSiteDocs[0].siteId);
    expect(result[0].psnorgId).toEqual(
      mockSiteDocs[0].siteDocPartics[0].psnorgId,
    );
    // expect(result[0].displayName).toEqual(mockSiteDocs[0].siteDocPartics[0].displayName);
  });
});
