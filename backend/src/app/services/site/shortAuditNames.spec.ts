import { EntityManager } from 'typeorm';
import { UserActionEnum } from '../../common/userActionEnum';
import { SiteProfileLandUses } from '../../entities/siteProfileLandUses.entity';
import { SiteService } from './site.service';

describe('names written to columns of 16 characters', () => {
  const user = { givenName: 'Christopher-James' };
  const save = jest.fn(async (entity, data) => data ?? entity);
  const entityManager = {
    create: (_entity, data) => data,
    find: async () => [],
    findOne: async () => ({}),
    save,
  } as unknown as EntityManager;
  const service: SiteService = Object.assign(
    Reflect.construct(SiteService, []),
    { sitesLogger: { log: jest.fn(), debug: jest.fn(), error: jest.fn() } },
  );

  beforeEach(() => jest.clearAllMocks());

  it('cuts the approver of a site', async () => {
    await service.updateSiteRegistryLastApprovedDate(
      entityManager,
      '456',
      user,
    );

    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ regUserid: 'Christopher-Jame' }),
    );
  });

  it('cuts the creator of a land use, and not who updated it', async () => {
    await service.processSiteDisclosure(
      [
        {
          apiAction: UserActionEnum.ADDED,
          dateCompleted: new Date('2020-01-01'),
          siteProfileSchedule2Refs: [
            { apiAction: UserActionEnum.ADDED, schedule2ReferenceCode: 'AG' },
          ],
        },
      ],
      user,
      entityManager,
      '456',
    );

    const [, [landUse]] = save.mock.calls.find(
      ([entity]) => entity === SiteProfileLandUses,
    );
    expect(landUse).toMatchObject({
      whoCreated: 'Christopher-Jame',
      whoUpdated: 'Christopher-James',
    });
  });
});
