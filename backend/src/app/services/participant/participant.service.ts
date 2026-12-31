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
import { formatDateOnlyToIso } from '../../utils/date.util';
import { formatParticipantLocation } from '../../utils/participant.util';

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
      const relations = [
        'psnorg',
        'psnorg.sisAddresses',
        'siteParticRoles',
        'siteParticRoles.prCode2',
      ];
      if (user?.identity_provider === UserTypeEum.IDIR) {
        if (showPending) {
          result = await this.siteParticsRepository.find({
            where: { siteId, srAction: SRApprovalStatusEnum.PENDING },
            relations,
            order: { whenUpdated: 'DESC' },
          });
        } else {
          result = await this.siteParticsRepository.find({
            where: { siteId },
            relations,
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
        // Transform the fetched site participants into the desired format
        const transformedObjects = result?.flatMap((item) =>
          item.siteParticRoles.map((role) => {
            const prCode = role.prCode?.trim() || '';
            return {
              particRoleId: role.id,
              id: item.id,
              siteId: item.siteId,
              psnorgId: item.psnorgId,
              effectiveDate: formatDateOnlyToIso(item.effectiveDate),
              endDate: formatDateOnlyToIso(item.endDate),
              note: item.note?.trim() || '', // Ensure note is trimmed and defaults to an empty string if null
              displayName: item.psnorg?.displayName?.trim() || '', // Safely access displayName with default value
              organizationName: item.psnorg?.organizationName?.trim() || '',
              location: formatParticipantLocation(item.psnorg),
              prCode,
              description: role.prCode2?.description?.trim() || prCode, // Preserve unknown role codes without silently blanking or remapping
              srValue:
                item.srAction === SRApprovalStatusEnum.PUBLIC &&
                role.srAction === SRApprovalStatusEnum.PUBLIC,
              srAction: role.srAction,
            };
          }),
        );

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
