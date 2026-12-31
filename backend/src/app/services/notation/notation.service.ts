import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Events } from '../../entities/events.entity';
import { NotationDto } from '../../dto/notation.dto';
import { plainToInstance } from 'class-transformer';
import { UserActionEnum } from '../../common/userActionEnum';
import { SRApprovalStatusEnum } from '../../common/srApprovalStatusEnum';
import { EventPartics } from '../../entities/eventPartics.entity';
import { LoggerService } from '../../logger/logger.service';
import { SnapshotsService } from '../snapshot/snapshot.service';
import { UserTypeEum } from '../../common/userType';
import { formatDateOnlyToIso } from '../../utils/date.util';
import { formatParticipantLocation } from '../../utils/participant.util';

@Injectable()
export class NotationService {
  constructor(
    @InjectRepository(Events)
    private notationRepository: Repository<Events>,
    @InjectRepository(EventPartics)
    private notationParticRepository: Repository<EventPartics>,
    private snapshotService: SnapshotsService,
    private readonly sitesLogger: LoggerService,
  ) {}

  /**
   * Fetches notations for a given site ID, including related participants.
   *
   * @param siteId - The ID of the site for which notations are to be fetched.
   * @returns An array of NotationDto objects, each containing event and participant details.
   * @throws Error if there's an issue retrieving the data.
   */
  async getSiteNotationBySiteId(
    siteId: string,
    showPending: boolean,
    user: any,
    includeDeleted: boolean = false,
  ) {
    this.sitesLogger.log('NotationService.getSiteNotationBySiteId() start');
    this.sitesLogger.debug('NotationService.getSiteNotationBySiteId() start');

    try {
      // Retrieve events associated with the given siteId
      let events: Events[] = [];
      let eventPartics: EventPartics[] = [];
      if (user?.identity_provider === UserTypeEum.IDIR) {
        if (showPending) {
          const whereClause: any = {
            siteId,
            srAction: SRApprovalStatusEnum.PENDING,
          };
          events = await this.notationRepository.find({
            where: whereClause,
          });
        } else {
          const whereClause: any = { siteId };
          if (!includeDeleted) {
            whereClause.whenDeleted = null;
          }
          events = await this.notationRepository.find({ where: whereClause });
        }

        if (events?.length > 0) {
          // Extract event IDs to fetch related participants in a single query
          const eventIds = events.map((event) => event.id);

          // Fetch event participants related to the retrieved events
          eventPartics = await this.notationParticRepository.find({
            where: { eventId: In(eventIds) },
            relations: ['psnorg', 'psnorg.sisAddresses', 'eprCode2'],
          });
        }
      } else {
        const userId: string = user?.sub ? user.sub : '';
        if (userId?.length === 0) {
          this.sitesLogger.log(
            'An invalid user was passed into NotationService.getSiteNotationBySiteId() end',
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
            events = snapshot?.snapshotData?.events;
            eventPartics =
              events.length > 0 && snapshot?.snapshotData?.eventsParticipants;
          }
        }
      }

      // If no events are found, return an empty array
      if (!events?.length) {
        return [];
      } else {
        // Create a mapping from event ID to its participants for quick lookup
        const eventParticsMap =
          eventPartics.length > 0 &&
          eventPartics?.reduce(
            (map, partic) => {
              if (!map[partic.eventId]) {
                map[partic.eventId] = [];
              }
              map[partic.eventId].push(partic);
              return map;
            },
            {} as { [key: string]: EventPartics[] },
          );

        // Transform events and their participants
        const transformedObjects = events?.map((event) => {
          // Get participants for the current event
          const eventParticsForEvent = eventParticsMap[event.id] || [];

          return {
            id: event.id,
            siteId: event.siteId,
            psnorgId: event.psnorgId,
            eventDate: formatDateOnlyToIso(event.eventDate),
            completionDate: formatDateOnlyToIso(event.completionDate),
            requirementDueDate: formatDateOnlyToIso(event.requirementDueDate),
            requirementReceivedDate: formatDateOnlyToIso(
              event.requirementReceivedDate,
            ),
            requiredAction: event?.requiredAction?.trim(),
            note: event?.note?.trim(),
            etypCode: event?.etypCode,
            eclsCode: event?.eclsCode,
            userAction: event?.userAction ?? UserActionEnum.DEFAULT,
            srAction: event?.srAction === SRApprovalStatusEnum.PUBLIC,
            whenCreated: event?.whenCreated,
            whenUpdated: event?.whenUpdated,
            whenDeleted: event?.whenDeleted,
            whenRestored: event?.whenRestored,
            notationParticipant: eventParticsForEvent?.map((partic) => ({
              eventParticId: partic?.id,
              eventId: partic?.eventId,
              spId: partic?.spId,
              eprCode: partic?.eprCode?.trim() || '',
              roleDescription:
                partic?.eprCode2?.description?.trim() ||
                partic?.eprCode?.trim() ||
                '',
              psnorgId: partic?.psnorgId,
              displayName: partic?.psnorg?.displayName?.trim() || '',
              organizationName: partic?.psnorg?.organizationName?.trim() || '',
              location: formatParticipantLocation(partic?.psnorg),
              userAction: partic?.userAction ?? UserActionEnum.DEFAULT,
              srValue: partic?.srAction === SRApprovalStatusEnum.PUBLIC,
              srAction: partic?.srAction,
              whenCreated: partic?.whenCreated,
              whenUpdated: partic?.whenUpdated,
            })),
          };
        });

        this.sitesLogger.log('NotationService.getSiteNotationBySiteId() end');
        this.sitesLogger.debug('NotationService.getSiteNotationBySiteId() end');
        // Transform plain objects into NotationDto instances
        return plainToInstance(NotationDto, transformedObjects);
      }
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in NotationService.getSiteNotationBySiteId() end',
        JSON.stringify(error),
      );
      // Handle or log the error as needed
      throw new HttpException(
        `Failed to retrieve site notations by site ID: ${siteId}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
