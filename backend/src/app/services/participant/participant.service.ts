import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { SiteParticsDto } from '../../dto/sitePartics.dto';
import { SitePartics } from '../../entities/sitePartics.entity';
import { Repository } from 'typeorm';
import { LoggerService } from '../../logger/logger.service';
import { UserActionEnum } from '../../common/userActionEnum';
import { SRApprovalStatusEnum } from '../../common/srApprovalStatusEnum';
import { SnapshotsService } from '../snapshot/snapshot.service';
import { UserTypeEum } from '../../common/userType';

@Injectable()
export class ParticipantService {
  constructor(
    @InjectRepository(SitePartics)
    private readonly siteParticsRepository: Repository<SitePartics>,
    private readonly sitesLogger: LoggerService,
    private snapshotService: SnapshotsService,
  ) {}

  /**
   * Retrieves site participants for a given site ID and transforms the data into DTOs.
   *
   * @param siteId - The ID of the site for which participants are to be fetched.
   * @returns An array of SiteParticsDto objects containing participant details.
   * @throws Error if there is an issue retrieving the data.
   */
  async getSiteParticipantsBySiteId(
    siteId: string,
    showPending: boolean,
    user: any,
  ): Promise<SiteParticsDto[]> {
    try {
      this.sitesLogger.log(
        'ParticipantService.getSiteParticipantsBySiteId() start',
      );
      this.sitesLogger.debug(
        'ParticipantService.getSiteParticipantsBySiteId() start',
      );

      // Fetch site participants based on the given siteId
      let result = [];
      if (user?.identity_provider === UserTypeEum.IDIR) {
        if (showPending) {
          result = await this.siteParticsRepository.find({
            where: { siteId, srAction: SRApprovalStatusEnum.PENDING },
            relations: ['psnorg', 'siteParticRoles', 'siteParticRoles.prCode2'],
            order: { whenUpdated: 'DESC' },
          });
        } else {
          result = await this.siteParticsRepository.find({
            where: { siteId },
            relations: ['psnorg', 'siteParticRoles', 'siteParticRoles.prCode2'],
            order: { whenUpdated: 'DESC' },
          });
        }
      } else {
        const userId: string = user?.sub ? user.sub : '';
        if (userId?.length === 0) {
          this.sitesLogger.log(
            'An invalid user was passed into ParticipantService.getSiteParticipantsBySiteId() end',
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
            result = snapshot?.snapshotData?.siteParticipants;
          }
        }
      }

      if (!result?.length) {
        return [];
      } else {
        // Return one participant per site_partics.id, with every role retained.
        const transformedObjects = result
          ?.filter((item) => item.siteParticRoles?.length)
          .map((item) => {
            const roles = item.siteParticRoles.map((role) => ({
              particRoleId: role.id,
              prCode: role.prCode?.trim() || '',
              description: role.prCode2?.description?.trim() || '',
              srAction: role.srAction,
              srValue: role.srAction === SRApprovalStatusEnum.PUBLIC,
            }));
            const firstRole = roles[0];
            const roleDescriptions = roles
              .map((role) => role.description || role.prCode)
              .filter((name) => name?.trim())
              .join(', ');
            return {
              particRoleId: firstRole.particRoleId,
              id: item.id,
              siteId: item.siteId,
              psnorgId: item.psnorgId,
              effectiveDate:
                item.effectiveDate &&
                new Date(item.effectiveDate).toISOString(),
              endDate: item.endDate
                ? new Date(item.endDate).toISOString()
                : null,
              note: item.note?.trim() || '',
              displayName: item.psnorg?.displayName?.trim() || '',
              prCode: firstRole.prCode,
              description: roleDescriptions,
              roleDescriptions,
              roles,
              srValue:
                item.srAction === SRApprovalStatusEnum.PUBLIC ||
                firstRole.srValue
                  ? true
                  : false,
              srAction: firstRole.srAction,
            };
          });

        // Convert the transformed objects into DTOs
        const sitePartics = plainToInstance(SiteParticsDto, transformedObjects);

        this.sitesLogger.log(
          'ParticipantService.getSiteParticipantsBySiteId() end',
        );
        this.sitesLogger.debug(
          'ParticipantService.getSiteParticipantsBySiteId() end',
        );
        return sitePartics;
      }
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in ParticipantService.getSiteParticipantsBySiteId() end',
        JSON.stringify(error),
      );
      // Log or handle the error as necessary
      throw new HttpException(
        `Failed to retrieve site participants by siteId: ${siteId}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
