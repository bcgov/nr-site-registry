import { Field, Float, InputType, ObjectType } from '@nestjs/graphql';
import { ResponseDto } from './response/response.dto';
import { BaseHttpResponse } from './response/baseHttpResponse';
import {
  ChangeAuditEntityDTO,
  ChangeAuditObjectTypeDTO,
} from './changeAuditEntity.dto';

@ObjectType()
export class DisclosureResponse extends ResponseDto {
  @Field(() => [SiteProfilesDTO], { nullable: true })
  data: SiteProfilesDTO[] | null;
}

@ObjectType()
export class SiteProfilesDTO extends ChangeAuditObjectTypeDTO {
  @Field()
  id: string;

  @Field({ nullable: true })
  siteId?: string | null;

  @Field()
  dateCompleted: Date;

  @Field({ nullable: true })
  rwmDateDecision: Date | null;

  @Field({ nullable: true })
  localAuthDateRecd: Date | null;

  @Field({ nullable: true })
  siteRegDateRecd: Date | null;

  @Field({ nullable: true })
  siteRegDateEntered: Date | null;

  @Field({ nullable: true })
  localAuthDateSubmitted: Date | null;

  @Field({ nullable: true })
  localAuthDateForwarded: Date | null;

  @Field({ nullable: true })
  rwmDateReceived: Date | null;

  @Field({ nullable: true })
  rwmParticId: string | null;

  @Field({ nullable: true })
  plannedActivityComment: string | null;

  @Field({ nullable: true })
  siteDisclosureComment: string | null;

  @Field({ nullable: true })
  govDocumentsComment: string | null;

  @Field({ nullable: true })
  whenCreated: Date | null;

  @Field({ nullable: true })
  whenUpdated: Date | null;

  @Field(() => [SiteProfileSchedule2RefDTO], { nullable: true })
  siteProfileSchedule2Refs?: SiteProfileSchedule2RefDTO[] | null;

  @Field(() => [SiteProfileQADTO], { nullable: true })
  siteProfileQA?: SiteProfileQADTO[] | null;

  @Field({ nullable: true })
  localAuthorityName?: string | null;

  @Field({ nullable: true })
  localAuthorityAgency?: string | null;

  @Field({ nullable: true })
  localAuthorityAddress?: string | null;

  @Field({ nullable: true })
  localAuthorityEmail?: string | null;

  @Field({ nullable: true })
  localAuthorityPhone?: string | null;

  @Field({ nullable: true })
  localAuthorityFax?: string | null;

  @Field({ nullable: true })
  siteRegistrarName?: string | null;

  @Field({ nullable: true })
  regionalWasteManagerName?: string | null;

  @Field({ nullable: true })
  regionalWasteManagerPhone?: string | null;

  @Field({ nullable: true })
  regionalWasteManagerFax?: string | null;

  @Field({ nullable: true })
  completorName?: string | null;

  @Field({ nullable: true })
  contactName?: string | null;

  @Field(() => [DisclosureOwnerDTO], { nullable: true })
  owners?: DisclosureOwnerDTO[] | null;

  @Field({ nullable: true })
  siteAddress?: string | null;

  @Field({ nullable: true })
  siteCity?: string | null;

  @Field({ nullable: true })
  sitePostalCode?: string | null;

  @Field({ nullable: true })
  latitude?: string | null;

  @Field({ nullable: true })
  longitude?: string | null;

  @Field(() => [String], { nullable: true })
  pids?: string[] | null;

  @Field({ nullable: true })
  comments?: string | null;

  @Field({ nullable: true })
  localAuthName?: string | null;

  @Field({ nullable: true })
  localAuthAgency?: string | null;

  @Field({ nullable: true })
  localAuthAddress1?: string | null;

  @Field({ nullable: true })
  localAuthEmail?: string | null;

  @Field({ nullable: true })
  localAuthPhoneAreaCode?: string | null;

  @Field({ nullable: true })
  localAuthPhoneNo?: string | null;

  @Field({ nullable: true })
  localAuthFaxAreaCode?: string | null;

  @Field({ nullable: true })
  localAuthFaxNo?: string | null;

  @Field({ nullable: true })
  rwmPhoneAreaCode?: string | null;

  @Field({ nullable: true })
  rwmPhoneNo?: string | null;

  @Field({ nullable: true })
  rwmFaxAreaCode?: string | null;

  @Field({ nullable: true })
  rwmFaxNo?: string | null;

  @Field({ nullable: true })
  completorParticId?: string | null;

  @Field({ nullable: true })
  contactParticId?: string | null;

  @Field({ nullable: true })
  siteRegParticId?: string | null;

  @Field(() => Float, { nullable: true })
  latDegrees?: number | null;

  @Field(() => Float, { nullable: true })
  latMinutes?: number | null;

  @Field({ nullable: true })
  latSeconds?: string | null;

  @Field(() => Float, { nullable: true })
  longDegrees?: number | null;

  @Field(() => Float, { nullable: true })
  longMinutes?: number | null;

  @Field({ nullable: true })
  longSeconds?: string | null;

  @Field(() => [DisclosureQuestionGroupDTO], { nullable: true })
  questionGroups?: DisclosureQuestionGroupDTO[] | null;

  @Field({ nullable: true })
  historicalQuestionsApply?: boolean | null;
}

@ObjectType()
export class DisclosureQuestionDTO {
  @Field({ nullable: true })
  questionId?: string | null;

  @Field()
  question: string;

  @Field({ nullable: true })
  response?: string | null;
}

@ObjectType()
export class DisclosureQuestionGroupDTO {
  @Field({ nullable: true })
  categoryId?: string | null;

  @Field()
  category: string;

  @Field(() => [DisclosureQuestionDTO])
  questions: DisclosureQuestionDTO[];
}

@ObjectType()
export class DisclosureOwnerDTO {
  @Field({ nullable: true })
  spId?: string | null;

  @Field({ nullable: true })
  name?: string | null;

  @Field({ nullable: true })
  companyContact?: string | null;

  @Field()
  authorizedAgent: boolean;
}

@ObjectType()
export class SiteProfileQADTO {
  @Field({ nullable: true })
  question: string | null;

  @Field({ nullable: true })
  category: string | null;
}

// Output DTO — keeps the original field names the frontend expects.
// Backed by SiteProfileLandUses table; schedule2ReferenceCode maps to lutCode.
@ObjectType()
export class SiteProfileSchedule2RefDTO extends ChangeAuditObjectTypeDTO {
  @Field()
  id: string;

  @Field()
  schedule2ReferenceCode: string;
}

@InputType()
export class DisclosureQuestionInputDTO {
  @Field({ nullable: true })
  questionId?: string | null;

  @Field({ nullable: true })
  question?: string | null;

  @Field({ nullable: true })
  response?: string | null;
}

@InputType()
export class DisclosureQuestionGroupInputDTO {
  @Field({ nullable: true })
  categoryId?: string | null;

  @Field({ nullable: true })
  category?: string | null;

  @Field(() => [DisclosureQuestionInputDTO], { nullable: true })
  questions?: DisclosureQuestionInputDTO[] | null;
}

@InputType()
export class SiteProfilesInputDTO extends ChangeAuditEntityDTO {
  @Field()
  id: string;

  @Field({ nullable: true })
  siteId?: string | null;

  @Field()
  dateCompleted: Date;

  @Field({ nullable: true })
  rwmDateDecision: Date | null;

  @Field({ nullable: true })
  localAuthDateRecd: Date | null;

  @Field({ nullable: true })
  siteRegDateRecd: Date | null;

  @Field({ nullable: true })
  siteRegDateEntered: Date | null;

  @Field({ nullable: true })
  localAuthDateSubmitted: Date | null;

  @Field({ nullable: true })
  localAuthDateForwarded: Date | null;

  @Field({ nullable: true })
  rwmDateReceived: Date | null;

  @Field({ nullable: true })
  rwmParticId: string | null;

  @Field({ nullable: true })
  plannedActivityComment: string | null;

  @Field({ nullable: true })
  siteDisclosureComment: string | null;

  @Field({ nullable: true })
  govDocumentsComment: string | null;

  @Field({ nullable: true })
  localAuthName?: string | null;

  @Field({ nullable: true })
  localAuthAgency?: string | null;

  @Field({ nullable: true })
  localAuthAddress1?: string | null;

  @Field({ nullable: true })
  localAuthEmail?: string | null;

  @Field({ nullable: true })
  localAuthPhoneAreaCode?: string | null;

  @Field({ nullable: true })
  localAuthPhoneNo?: string | null;

  @Field({ nullable: true })
  localAuthFaxAreaCode?: string | null;

  @Field({ nullable: true })
  localAuthFaxNo?: string | null;

  @Field({ nullable: true })
  rwmPhoneAreaCode?: string | null;

  @Field({ nullable: true })
  rwmPhoneNo?: string | null;

  @Field({ nullable: true })
  rwmFaxAreaCode?: string | null;

  @Field({ nullable: true })
  rwmFaxNo?: string | null;

  @Field({ nullable: true })
  siteAddress?: string | null;

  @Field({ nullable: true })
  siteCity?: string | null;

  @Field({ nullable: true })
  sitePostalCode?: string | null;

  @Field({ nullable: true })
  comments?: string | null;

  @Field({ nullable: true })
  completorName?: string | null;

  @Field({ nullable: true })
  contactName?: string | null;

  @Field({ nullable: true })
  regionalWasteManagerName?: string | null;

  @Field({ nullable: true })
  siteRegistrarName?: string | null;

  @Field({ nullable: true })
  completorParticId?: string | null;

  @Field({ nullable: true })
  contactParticId?: string | null;

  @Field({ nullable: true })
  siteRegParticId?: string | null;

  @Field({ nullable: true })
  ownerName?: string | null;

  @Field({ nullable: true })
  ownerCompanyContact?: string | null;

  @Field({ nullable: true })
  ownerAuthorizedAgent?: string | null;

  @Field({ nullable: true })
  ownerSpId?: string | null;

  @Field(() => Float, { nullable: true })
  latDegrees?: number | null;

  @Field(() => Float, { nullable: true })
  latMinutes?: number | null;

  @Field({ nullable: true })
  latSeconds?: string | null;

  @Field(() => Float, { nullable: true })
  longDegrees?: number | null;

  @Field(() => Float, { nullable: true })
  longMinutes?: number | null;

  @Field({ nullable: true })
  longSeconds?: string | null;

  @Field({ nullable: true })
  whenCreated: Date | null;

  @Field({ nullable: true })
  whenUpdated: Date | null;

  @Field(() => [SiteProfileSchedule2RefInputDTO], { nullable: true })
  siteProfileSchedule2Refs: SiteProfileSchedule2RefInputDTO[] | null;

  @Field(() => [DisclosureQuestionGroupInputDTO], { nullable: true })
  questionGroups?: DisclosureQuestionGroupInputDTO[] | null;
}

// Input DTO — keeps the original field names the frontend sends.
// Backed by SiteProfileLandUses table; schedule2ReferenceCode maps to lutCode.
@InputType()
export class SiteProfileSchedule2RefInputDTO extends ChangeAuditEntityDTO {
  @Field({ nullable: true })
  id?: string;

  @Field({ nullable: true })
  schedule2ReferenceCode?: string;
}

/**
 * Narrow service-to-service input for adding a site disclosure.
 * Only the SDS-mapped dates, Schedule 2 codes and three comments are settable;
 * SITE generates the record identity and audit columns.
 */
@InputType()
export class SiteDisclosureServiceInputDTO {
  @Field()
  dateCompleted: Date;

  @Field({ nullable: true })
  siteRegDateRecd?: Date | null;

  @Field({ nullable: true })
  localAuthDateRecd?: Date | null;

  @Field({ nullable: true })
  rwmDateDecision?: Date | null;

  @Field(() => [String], { nullable: true })
  schedule2ReferenceCodes?: string[] | null;

  @Field({ nullable: true })
  plannedActivityComment?: string | null;

  @Field({ nullable: true })
  siteDisclosureComment?: string | null;

  @Field({ nullable: true })
  govDocumentsComment?: string | null;
}

@ObjectType()
export class SaveSiteDisclosureForServiceResponse extends BaseHttpResponse {
  @Field(() => SiteProfilesDTO, { nullable: true })
  data?: SiteProfilesDTO | null;

  @Field({ nullable: true })
  errorCode?: string;

  constructor(
    message?: string,
    httpStatusCode?: number,
    success?: boolean,
    data?: SiteProfilesDTO | null,
    errorCode?: string,
  ) {
    super(message, httpStatusCode, success);
    this.data = data;
    this.errorCode = errorCode;
  }
}
