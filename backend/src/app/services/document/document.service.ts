import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SiteDocs } from '../../entities/siteDocs.entity';
import { IsNull, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { DocumentDto } from '../../dto/document.dto';
import { UserActionEnum } from '../../common/userActionEnum';
import { LoggerService } from '../../logger/logger.service';
import { SRApprovalStatusEnum } from '../../common/srApprovalStatusEnum';
import { SnapshotsService } from '../snapshot/snapshot.service';
import { UserTypeEum } from '../../common/userType';

@Injectable()
export class DocumentService {
  constructor(
    @InjectRepository(SiteDocs)
    private siteDocsRepository: Repository<SiteDocs>,
    private readonly sitesLogger: LoggerService,
    private snapshotService: SnapshotsService,
  ) {}

  /**
   * Retrieves site documents by site ID and transforms the data into a specific format.
   * @param siteId - The ID of the site to retrieve documents for.
   * @returns A promise that resolves to an array of DocumentDto objects.
   * @throws Error if there is an issue retrieving the data.
   */
  async getSiteDocumentsBySiteId(
    siteId: string,
    showPending: boolean,
    user: any,
  ) {
    try {
      this.sitesLogger.log('DocumentService.getSiteDocumentsBySiteId() start');
      this.sitesLogger.debug(
        'DocumentService.getSiteDocumentsBySiteId() start',
      );
      let result: SiteDocs[] = [];
      if (user?.identity_provider === UserTypeEum.IDIR) {
        if (showPending) {
          result = await this.siteDocsRepository.find({
            where: {
              siteId,
              srAction: SRApprovalStatusEnum.PENDING,
              whoDeleted: IsNull(),
              whenDeleted: IsNull(),
            },
            relations: ['siteDocPartics', 'siteDocPartics.psnorg'],
          });
        } else {
          result = await this.siteDocsRepository.find({
            where: { siteId, whoDeleted: IsNull(), whenDeleted: IsNull() },
            relations: ['siteDocPartics', 'siteDocPartics.psnorg'],
          });
        }
      } else {
        const userId: string = user?.sub ? user.sub : '';
        if (userId?.length === 0) {
          this.sitesLogger.log(
            'An invalid user was passed into DocumentService.getSiteDocumentsBySiteId() end',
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
            result = snapshot?.snapshotData?.documents;
          }
        }
      }

      // Return one document per site_docs.id, with every author retained.
      const response = result.map((res) => {
        const submissionDate = res?.submissionDate;
        const formattedSubmissionDate = submissionDate
          ? new Date(submissionDate) instanceof Date &&
            !isNaN(new Date(submissionDate).getTime())
            ? new Date(submissionDate).toISOString() // Convert to ISO string if valid
            : null // Set to null if it's not a valid date
          : null; // Handle null or undefined effectiveDate
        const documentDate = res?.documentDate;
        const formattedDocumentDate = submissionDate
          ? new Date(documentDate) instanceof Date &&
            !isNaN(new Date(documentDate).getTime())
            ? new Date(documentDate).toISOString() // Convert to ISO string if valid
            : null // Set to null if it's not a valid date
          : null; // Handle null or undefined effectiveDate
        const authors = (res.siteDocPartics ?? []).map((sdp) => ({
          docParticId: sdp.id,
          psnorgId: sdp.psnorgId,
          displayName: sdp.psnorg?.displayName ?? '',
          organizationName: sdp.psnorg?.organizationName,
          srAction: sdp.srAction,
          srValue: sdp.srAction === SRApprovalStatusEnum.PUBLIC,
        }));
        const firstAuthor = authors[0];
        const authorNames = authors
          .map((author) => author.displayName)
          .filter((name) => name?.trim())
          .join(', ');
        const document = {
          id: res.id,
          siteId: res.siteId,
          title: res.title,
          submissionDate: formattedSubmissionDate,
          srAction:
            res.srAction === SRApprovalStatusEnum.PUBLIC ||
            firstAuthor?.srAction === SRApprovalStatusEnum.PUBLIC,
          documentDate: formattedDocumentDate,
          bucketId: res.bucketId,
          objectId: res.objectId,
          whenCreated: res.whenCreated,
          whenUpdated: res.whenUpdated,
          authors,
          authorNames,
          docParticId: firstAuthor?.docParticId ?? '',
          psnorgId: firstAuthor?.psnorgId ?? '',
          displayName: authorNames,
          organizationName: firstAuthor?.organizationName ?? '',
        };

        return document;
      });

      // Convert plain objects to DocumentDto instances
      this.sitesLogger.log('DocumentService.getSiteDocumentsBySiteId() end');
      this.sitesLogger.debug('DocumentService.getSiteDocumentsBySiteId() end');
      return plainToInstance(DocumentDto, response);
    } catch (error) {
      this.sitesLogger.error(
        'Exception occured in DocumentService.getSiteDocumentsBySiteId() end',
        JSON.stringify(error),
      );
      // Provide more context in the error message
      throw new HttpException(
        `Failed to retrieve site documents by site ID: ${siteId}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
