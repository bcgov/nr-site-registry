import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateSnapshotDto } from '../../dto/snapshot.dto';
import { Snapshots } from '../../entities/snapshots.entity';
import { IsNull, Repository } from 'typeorm';
import { Sites } from '../../entities/sites.entity';
import { EventPartics } from '../../entities/eventPartics.entity';
import { SitePartics } from '../../entities/sitePartics.entity';
import { SiteDocs } from '../../entities/siteDocs.entity';
import { SiteAssocs } from '../../entities/siteAssocs.entity';
import { LandHistories } from '../../entities/landHistories.entity';
import { SiteSubdivisions } from '../../entities/siteSubdivisions.entity';
import { SiteProfiles } from '../../entities/siteProfiles.entity';
import { SnapshotSiteContent } from '../../dto/snapshotSiteContent';
import { Events } from '../../entities/events.entity';
import { LoggerService } from '../../logger/logger.service';
import { SRApprovalStatusEnum } from '../../common/srApprovalStatusEnum';
import { CartService } from '../cart/cart.service';

@Injectable()
export class SnapshotsService {
  constructor(
    @InjectRepository(Snapshots)
    private snapshotRepository: Repository<Snapshots>,
    @InjectRepository(Sites)
    private sitesRespository: Repository<Sites>,
    @InjectRepository(Events)
    private eventsRepositoryRepo: Repository<Events>,
    @InjectRepository(EventPartics)
    private eventsParticipantsRepo: Repository<EventPartics>,
    @InjectRepository(SitePartics)
    private siteParticipantsRepo: Repository<SitePartics>,
    @InjectRepository(SiteDocs)
    private siteDocumentsRepo: Repository<SiteDocs>,
    @InjectRepository(SiteAssocs)
    private siteAssociationsRepo: Repository<SiteAssocs>,
    @InjectRepository(LandHistories)
    private landHistoriesRepo: Repository<LandHistories>,
    @InjectRepository(SiteSubdivisions)
    private siteSubDivisionsRepo: Repository<SiteSubdivisions>,
    @InjectRepository(SiteProfiles)
    private siteProfilesRepo: Repository<SiteProfiles>,
    private readonly sitesLogger: LoggerService,
    private readonly cartService: CartService,
  ) {}

  async getSnapshots() {
    this.sitesLogger.log('SnapshotsService.getSnapshots() start');
    this.sitesLogger.debug('SnapshotsService.getSnapshots() start');
    try {
      const result = await this.snapshotRepository.find();
      this.sitesLogger.log('SnapshotsService.getSnapshots() end');
      this.sitesLogger.debug('SnapshotsService.getSnapshots() end');
      return result;
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in SnapshotsService.getSnapshots() end',
        JSON.stringify(error),
      );
      throw new HttpException(
        `Failed to retrieve snapshots.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getSnapshotsByUserId(userId: string) {
    this.sitesLogger.log('SnapshotsService.getSnapshotsByUserId() start');
    this.sitesLogger.debug('SnapshotsService.getSnapshotsByUserId() start');
    try {
      const result = await this.snapshotRepository.find({
        where: { userId },
        order: { whenCreated: 'DESC' },
      });
      this.sitesLogger.log('SnapshotsService.getSnapshotsByUserId() end');
      this.sitesLogger.debug('SnapshotsService.getSnapshotsByUserId() end');
      return result;
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in SnapshotsService.getSnapshotsByUserId() end',
        JSON.stringify(error),
      );
      throw new HttpException(
        `Failed to retrieve snapshots by userId: ${userId}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getSnapshotsBySiteId(siteId: string, userId: string) {
    this.sitesLogger.log('SnapshotsService.getSnapshotsBySiteId() start');
    this.sitesLogger.debug('SnapshotsService.getSnapshotsBySiteId() start');
    try {
      const result = await this.snapshotRepository.find({
        where: { siteId, userId },
        order: { whenCreated: 'DESC' },
      });
      this.sitesLogger.log('SnapshotsService.getSnapshotsBySiteId() end');
      this.sitesLogger.debug('SnapshotsService.getSnapshotsBySiteId() end');
      return result;
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in SnapshotsService.getSnapshotsBySiteId() end',
        JSON.stringify(error),
      );
      throw new HttpException(
        `Failed to retrieve snapshots by userId: ${userId} and siteId: ${siteId}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getMostRecentSnapshot(siteId: string, userId: string) {
    this.sitesLogger.log('SnapshotsService.getMostRecentSnapshot() start');
    this.sitesLogger.debug('SnapshotsService.getMostRecentSnapshot() start');
    try {
      const result = await this.snapshotRepository.findOne({
        where: { siteId, userId },
        order: { whenCreated: 'DESC' },
      });

      this.sitesLogger.log('SnapshotsService.getMostRecentSnapshot() end');
      this.sitesLogger.debug('SnapshotsService.getMostRecentSnapshot() end');
      return result;
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in SnapshotsService.getMostRecentSnapshot() end',
        JSON.stringify(error),
      );
      throw new HttpException(
        `Failed to retrieve the most recent snapshot.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getSnapshotsById(id: number) {
    this.sitesLogger.log('SnapshotsService.getSnapshotsById() start');
    this.sitesLogger.debug('SnapshotsService.getSnapshotsById() start');
    try {
      const result = await this.snapshotRepository.find({ where: { id } });
      this.sitesLogger.log('SnapshotsService.getSnapshotsById() end');
      this.sitesLogger.debug('SnapshotsService.getSnapshotsById() end');
      return result;
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in SnapshotsService.getSnapshotsById() end',
        JSON.stringify(error),
      );
      throw new HttpException(
        `Failed to retrieve snapshot by ID: ${id}.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  getNotatioParticipantsForSnapshotCreation = async (notationId: string) => {
    this.sitesLogger.log(
      'SnapshotsService.getNotatioParticipantsForSnapshotCreation() start',
    );
    try {
      if (notationId === '' || notationId === null) {
        throw Error('notation id cannot be empty');
      }
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() end',
      );
      return await this.eventsParticipantsRepo.find({
        where: {
          eventId: notationId,
          srAction: SRApprovalStatusEnum.PUBLIC,
        },
        relations: ['psnorg', 'psnorg.sisAddresses', 'eprCode2'],
      });
    } catch (error) {
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() error' +
          JSON.stringify(error),
      );
      throw error;
    }
  };

  getNotationsForSnapshotCreation = async (siteId: string) => {
    this.sitesLogger.log(
      'SnapshotsService.getNotatioParticipantsForSnapshotCreation() start',
    );
    try {
      if (siteId === '' || siteId === null) {
        throw Error('site id cannot be empty');
      }

      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() end',
      );
      return await this.eventsRepositoryRepo.find({
        where: { siteId, srAction: SRApprovalStatusEnum.PUBLIC },
      });
    } catch (error) {
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() error' +
          JSON.stringify(error),
      );
      throw error;
    }
  };

  getSiteParticipantsForSnapshotCreation = async (siteId: string) => {
    this.sitesLogger.log(
      'SnapshotsService.getNotatioParticipantsForSnapshotCreation() start',
    );
    try {
      if (siteId === '' || siteId === null) {
        throw Error('site id cannot be empty');
      }
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() end',
      );

      return await this.siteParticipantsRepo.find({
        relations: [
          'psnorg',
          'psnorg.sisAddresses',
          'siteParticRoles',
          'siteParticRoles.prCode2',
        ],
        join: {
          alias: 'siteParticipant',
          innerJoinAndSelect: {
            siteParticRoles: 'siteParticipant.siteParticRoles',
          },
        },
        where: {
          siteId,
          srAction: SRApprovalStatusEnum.PUBLIC, // Condition for the main table
          siteParticRoles: { srAction: SRApprovalStatusEnum.PUBLIC }, // Condition for related 'siteParticRoles'
        },
      });
    } catch (error) {
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() error' +
          JSON.stringify(error),
      );
      throw error;
    }
  };

  getSiteDocumentsForSnapshotCreation = async (siteId: string) => {
    this.sitesLogger.log(
      'SnapshotsService.getNotatioParticipantsForSnapshotCreation() start',
    );
    try {
      if (siteId === '' || siteId === null) {
        throw Error('site id cannot be empty');
      }
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() end',
      );
      return await this.siteDocumentsRepo.find({
        relations: [
          'siteDocPartics',
          'siteDocPartics.psnorg',
          'siteDocPartics.psnorg.sisAddresses',
          'siteDocPartics.dprCode2',
        ],
        join: {
          alias: 'siteDocument',
          innerJoinAndSelect: {
            siteDocPartics: 'siteDocument.siteDocPartics',
            psnorg: 'siteDocPartics.psnorg',
          },
        },
        where: {
          siteId, // Filter for main table
          srAction: SRApprovalStatusEnum.PUBLIC, // Filter for main table
          whoDeleted: IsNull(),
          whenDeleted: IsNull(),
          siteDocPartics: {
            srAction: SRApprovalStatusEnum.PUBLIC, // Filter for related siteDocPartics
            whoDeleted: IsNull(),
            whenDeleted: IsNull(),
          },
        },
      });
    } catch (error) {
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() error' +
          JSON.stringify(error),
      );
      throw error;
    }
  };

  getLandHisotoriesForSnapshotCreation = async (siteId: string) => {
    this.sitesLogger.log(
      'SnapshotsService.getNotatioParticipantsForSnapshotCreation() start',
    );
    try {
      if (siteId === '' || siteId === null) {
        throw Error('site id cannot be empty');
      }
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() end',
      );
      return this.landHistoriesRepo.find({
        where: { siteId, srAction: SRApprovalStatusEnum.PUBLIC },
        relations: ['landUse'],
      });
    } catch (error) {
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() error' +
          JSON.stringify(error),
      );
      throw error;
    }
  };

  getDisclosureForSnapshotCreation = async (siteId: string) => {
    this.sitesLogger.log(
      'SnapshotsService.getDisclosureForSnapshotCreation() start',
    );
    try {
      if (siteId === '' || siteId === null) {
        throw Error('site id cannot be empty');
      }
      this.sitesLogger.log(
        'SnapshotsService.getDisclosureForSnapshotCreation() end',
      );
      return this.siteProfilesRepo.find({
        where: { siteId, srAction: SRApprovalStatusEnum.PUBLIC },
        relations: [
          'siteProfileLandUses',
          'profileAnswers',
          'profileAnswers.question',
          'profileAnswers.question.category',
        ],
      });
    } catch (error) {
      this.sitesLogger.log(
        'SnapshotsService.getDisclosureForSnapshotCreation() error' +
          JSON.stringify(error),
      );
      throw error;
    }
  };

  getSubDivisionsForSnapshotCreation = async (siteId: string) => {
    this.sitesLogger.log(
      'SnapshotsService.getNotatioParticipantsForSnapshotCreation() start',
    );
    try {
      if (siteId === '' || siteId === null) {
        throw Error('site id cannot be empty');
      }
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() end',
      );
      return await this.siteSubDivisionsRepo.find({
        where: { siteId, srAction: SRApprovalStatusEnum.PUBLIC },
      });
    } catch (error) {
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() error' +
          JSON.stringify(error),
      );
      throw error;
    }
  };

  getSiteAssociationsForSnapshotCreation = async (siteId: string) => {
    this.sitesLogger.log(
      'SnapshotsService.getNotatioParticipantsForSnapshotCreation() start',
    );
    try {
      if (siteId === '' || siteId === null) {
        throw Error('site id cannot be empty');
      }
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() end',
      );
      return await this.siteAssociationsRepo.find({
        where: { siteId, srAction: SRApprovalStatusEnum.PUBLIC },
      });
    } catch (error) {
      this.sitesLogger.log(
        'SnapshotsService.getNotatioParticipantsForSnapshotCreation() error' +
          JSON.stringify(error),
      );
      throw error;
    }
  };

  async createSnapshotForSites(
    inputDto: CreateSnapshotDto[],
    userInfo: any,
  ): Promise<boolean> {
    this.sitesLogger.log('SnapshotsService.createSnapshotForSites() start');
    this.sitesLogger.debug('SnapshotsService.createSnapshotForSites() start');
    try {
      const snapShotsToBeSaved = [];

      const createSnapShotContent = inputDto.map(async (dto) => {
        if (dto) {
          const { siteId } = dto;
          const eventPartics: any = [];
          if (siteId !== '') {
            const snapShotContent: SnapshotSiteContent =
              new SnapshotSiteContent();

            snapShotContent.sitesSummary = await this.sitesRespository.findOne({
              where: {
                id: siteId,
                srAction: SRApprovalStatusEnum.PUBLIC,
                whoDeleted: IsNull(), // Prevent purchasing snapshots of deleted sites
              },
              relations: ['siteRegistry'],
            });

            if (snapShotContent.sitesSummary === null) {
              throw new Error('Site not found');
            }

            snapShotContent.events =
              await this.getNotationsForSnapshotCreation(siteId);

            await Promise.all(
              snapShotContent.events.map(async (event) => {
                const response =
                  await this.getNotatioParticipantsForSnapshotCreation(
                    event.id,
                  );
                if (response?.length > 0) {
                  eventPartics.push(...response);
                }
              }),
            );
            snapShotContent.eventsParticipants = eventPartics;

            snapShotContent.siteParticipants =
              await this.getSiteParticipantsForSnapshotCreation(siteId);

            snapShotContent.documents =
              await this.getSiteDocumentsForSnapshotCreation(siteId);

            snapShotContent.profiles =
              await this.getDisclosureForSnapshotCreation(siteId);

            snapShotContent.landHistories =
              await this.getLandHisotoriesForSnapshotCreation(siteId);

            snapShotContent.subDivisions =
              await this.getSubDivisionsForSnapshotCreation(siteId);

            snapShotContent.siteAssociations =
              await this.getSiteAssociationsForSnapshotCreation(siteId);

            const newSnapshot = {
              userId: userInfo.sub,
              siteId: siteId,
              transactionId: new Date().getTime().toString(),
              snapshotData: snapShotContent,
              whenCreated: new Date(),
              whoCreated: userInfo.givenName,
            };

            snapShotsToBeSaved.push(newSnapshot);
          } else {
            this.sitesLogger.log(
              'SnapshotsService.createSnapshotForSites() Site id is empty',
            );
          }
        } else {
          this.sitesLogger.log(
            'SnapshotsService.createSnapshotForSites() createSnapshotForUser dto is null',
          );
        }
      });

      await Promise.all(createSnapShotContent);

      const saveResult = await this.snapshotRepository.save(snapShotsToBeSaved);

      if (saveResult?.length > 0) {
        // Delete purchased sites from cart
        const siteIdsToDelete = inputDto
          .filter((dto) => dto.siteId)
          .map((dto) => ({ siteId: dto.siteId, userId: userInfo.sub }));

        if (siteIdsToDelete.length > 0) {
          await this.cartService.deleteCartWithSiteId(
            siteIdsToDelete,
            userInfo.sub,
          );
        }

        this.sitesLogger.log('SnapshotsService.createSnapshotForSites() end');
        this.sitesLogger.debug('SnapshotsService.createSnapshotForSites() end');
        return true;
      } else {
        this.sitesLogger.log('SnapshotsService.createSnapshotForSites() end');
        this.sitesLogger.debug('SnapshotsService.createSnapshotForSites() end');
        return false;
      }
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in SnapshotsService.createSnapshotForSites() end',
        JSON.stringify(error),
      );
      throw new HttpException(
        `Failed to create snapshot.`,
        HttpStatus.EXPECTATION_FAILED,
      );
    }
  }

  async getPurchasedSitesForUser(
    userId: string,
    page: number = 1,
    pageSize: number = 10,
    sortBy: string = 'purchaseDate',
    sortByDir: string = 'DESC',
  ) {
    this.sitesLogger.log('SnapshotsService.getPurchasedSitesForUser() start');
    try {
      const sortColumnMap: Record<string, string> = {
        siteId: 'site_id',
        address: 'addr_line_1',
        city: 'city',
        purchaseDate: 'purchase_date',
        status: 'status',
      };

      const sortColumn = sortColumnMap[sortBy] || 'purchase_date';
      const sortDirection = sortByDir?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
      const offset = (page - 1) * pageSize;

      const query = `
        WITH purchased AS (
          SELECT
            s.site_id,
            si.addr_line_1,
            si.addr_line_2,
            si.addr_line_3,
            si.city,
            MAX(s.when_created) AS purchase_date,
            CASE
              WHEN EXISTS (
                SELECT 1 FROM (
                  SELECT id AS site_id, sr_action, when_updated FROM sites.sites WHERE id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.events WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.site_partics WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.site_docs WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.site_assocs WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.land_histories WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.site_profiles WHERE site_id = s.site_id
                ) combined WHERE combined.sr_action = 'pending'
              ) THEN 'pending'
              WHEN EXISTS (
                SELECT 1 FROM (
                  SELECT id AS site_id, sr_action, when_updated FROM sites.sites WHERE id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.events WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.site_partics WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.site_docs WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.site_assocs WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.land_histories WHERE site_id = s.site_id
                  UNION ALL SELECT site_id, sr_action, when_updated FROM sites.site_profiles WHERE site_id = s.site_id
                ) combined WHERE combined.sr_action = 'public' AND combined.when_updated > MAX(s.when_created)
              ) THEN 'outdated'
              ELSE 'current'
            END AS status
          FROM sites.snapshots s
          JOIN sites.sites si ON si.id = s.site_id
          WHERE s.user_id = $1
          GROUP BY s.site_id, si.addr_line_1, si.addr_line_2, si.addr_line_3, si.city
        )
        SELECT *, COUNT(*) OVER() AS total_count
        FROM purchased
        ORDER BY ${sortColumn} ${sortDirection}
        LIMIT $2 OFFSET $3
      `;

      const entityManager = this.snapshotRepository.manager;
      const result = await entityManager.query(query, [
        userId,
        pageSize,
        offset,
      ]);

      const totalRecords =
        result.length > 0 ? parseInt(result[0].total_count, 10) : 0;

      this.sitesLogger.log('SnapshotsService.getPurchasedSitesForUser() end');
      return {
        data: result.map((row: any) => ({
          siteId: row.site_id,
          address: [row.addr_line_1, row.addr_line_2, row.addr_line_3]
            .filter(Boolean)
            .join(' '),
          city: row.city,
          purchaseDate: row.purchase_date,
          status: row.status,
        })),
        totalRecords,
      };
    } catch (error) {
      this.sitesLogger.error(
        'Exception in SnapshotsService.getPurchasedSitesForUser()',
        JSON.stringify(error),
      );
      throw new HttpException(
        'Failed to retrieve purchased sites.',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getBannerType(siteId: string, userId: string): Promise<string> {
    try {
      const query = `
          WITH Combined AS (
            SELECT id as site_id, sr_action, when_updated FROM sites.sites
            WHERE id = $1 AND sr_action <> 'private'
            UNION ALL
            SELECT site_id, sr_action, when_updated FROM sites.events
            WHERE site_id = $1  AND sr_action <> 'private'
            UNION ALL
            SELECT e.site_id, ep.sr_action, ep.when_updated FROM sites.event_partics ep
            INNER JOIN sites.events e ON ep.event_id = e.id
            WHERE e.site_id = $1 AND ep.sr_action <> 'private'
            UNION ALL
            SELECT site_id, sr_action, when_updated FROM sites.site_partics
            WHERE site_id = $1 AND sr_action <> 'private'
            UNION ALL
            SELECT site_id, sr_action, when_updated FROM sites.site_docs
            WHERE site_id = $1 AND sr_action <> 'private'
            UNION ALL
            SELECT site_id, sr_action, when_updated FROM sites.site_assocs
            WHERE site_id = $1 AND sr_action <> 'private'
            UNION ALL
            SELECT site_id, sr_action, when_updated FROM sites.land_histories
            WHERE site_id = $1 AND sr_action <> 'private'
            UNION ALL
            SELECT site_id, sr_action, when_updated FROM sites.site_subdivisions
            WHERE site_id = $1 AND sr_action <> 'private'
            UNION ALL
            SELECT site_id, sr_action, when_updated FROM sites.site_profiles
            WHERE site_id = $1 AND sr_action <> 'private'
            UNION ALL
            SELECT site_id, sr_action, COALESCE(when_updated, when_created) as when_updated FROM sites.site_profile_land_uses
            WHERE site_id = $1 AND sr_action <> 'private'
          ),
          PendingCheck AS (
            SELECT 'pending' AS bannertype
            FROM Combined
            WHERE sr_action = 'pending' AND site_id = $1
            LIMIT 1
          ),
          LatestSnapshot AS (
            SELECT s.site_id, s.user_id, MAX(s.when_created) AS latest_created_date
            FROM sites.snapshots s
            WHERE s.site_id = $1 AND s.user_id = $2
            GROUP BY s.site_id, s.user_id
          ),
          StatusCheck AS (
            SELECT
              COALESCE(MAX(CASE
                WHEN c.sr_action = 'public' AND c.when_updated > ls.latest_created_date THEN 'outdated'
                ELSE 'current'
              END), 'current') AS bannertype
            FROM Combined c
            RIGHT JOIN LatestSnapshot ls ON c.site_id = ls.site_id
            WHERE NOT EXISTS (SELECT 1 FROM PendingCheck)
            GROUP BY c.site_id
          )
          SELECT bannertype FROM PendingCheck
          UNION ALL
          SELECT DISTINCT bannertype FROM StatusCheck
          LIMIT 1;
        `;

      const entityManager = this.snapshotRepository.manager;
      const result = await entityManager.query(query, [siteId, userId]);
      return result?.length > 0 ? result[0].bannertype : 'unknown';
    } catch (error) {
      throw new HttpException(
        `Failed to determine banner type.`,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
