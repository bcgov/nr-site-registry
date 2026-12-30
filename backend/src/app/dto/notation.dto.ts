import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { ResponseDto } from './response/response.dto';
import { IsString } from 'class-validator';
import {
  ChangeAuditEntityDTO,
  ChangeAuditObjectTypeDTO,
} from './changeAuditEntity.dto';

@ObjectType()
export class NotationResponse extends ResponseDto {
  @Field(() => [NotationDto], { nullable: true })
  data: NotationDto[] | null;
}

@ObjectType()
export class NotationDto extends ChangeAuditObjectTypeDTO {
  @Field()
  @IsString()
  id: string;

  @Field()
  @IsString()
  psnorgId: string;

  @Field()
  @IsString()
  siteId: string;

  @Field({ nullable: true })
  eventDate: Date | null;

  @Field({ nullable: true })
  completionDate: Date | null;

  @Field()
  etypCode: string;

  @Field()
  eclsCode: string;

  @Field({ nullable: true })
  requiredAction: string | null;

  @Field({ nullable: true })
  note: string | null;

  @Field({ nullable: true })
  requirementDueDate: Date | null;

  @Field({ nullable: true })
  requirementReceivedDate: Date | null;

  @Field()
  whenCreated: Date;

  @Field({ nullable: true })
  whenUpdated: Date | null;

  @Field({ nullable: true })
  whenDeleted: Date | null;

  @Field({ nullable: true })
  whenRestored: Date | null;

  @Field(() => [NotationParticipantDto], { nullable: true })
  notationParticipant: NotationParticipantDto[] | null;
}

@InputType()
export class NotationIputDTO extends ChangeAuditEntityDTO {
  @Field()
  @IsString()
  id: string;

  @Field()
  @IsString()
  psnorgId: string;

  @Field({ nullable: true })
  @IsString()
  siteId?: string | null;

  @Field({ nullable: true })
  eventDate: Date | null;

  @Field({ nullable: true })
  completionDate: Date | null;

  @Field()
  etypCode: string;

  @Field()
  eclsCode: string;

  @Field({ nullable: true })
  requiredAction: string | null;

  @Field({ nullable: true })
  note: string | null;

  @Field({ nullable: true })
  requirementDueDate: Date | null;

  @Field({ nullable: true })
  requirementReceivedDate: Date | null;

  @Field({ nullable: true })
  whenCreated: Date | null;

  @Field({ nullable: true })
  whenUpdated: Date | null;

  @Field({ nullable: true })
  whenDeleted: Date | null;

  @Field({ nullable: true })
  whenRestored: Date | null;

  @Field(() => [NotationParticipantInputDTO], { nullable: true })
  notationParticipant: NotationParticipantInputDTO[] | null;
}

@ObjectType()
export class NotationParticipantDto extends ChangeAuditObjectTypeDTO {
  @Field()
  eventParticId: string;

  @Field()
  eventId: string;

  @Field()
  eprCode: string;

  @Field({ nullable: true })
  roleDescription?: string | null;

  @Field()
  psnorgId: string;

  @Field()
  @IsString()
  displayName: string;

  @Field({ nullable: true })
  organizationName?: string | null;

  @Field({ nullable: true })
  location?: string | null;

  @Field()
  whenCreated: Date;

  @Field({ nullable: true })
  whenUpdated: Date | null;
}

@InputType()
export class NotationParticipantInputDTO extends ChangeAuditEntityDTO {
  @Field()
  eventParticId: string;

  @Field()
  eventId: string;

  @Field()
  eprCode: string;

  @Field({ nullable: true })
  roleDescription?: string | null;

  @Field()
  psnorgId: string;

  @Field()
  @IsString()
  displayName: string;

  @Field({ nullable: true })
  organizationName?: string | null;

  @Field({ nullable: true })
  location?: string | null;

  @Field({ nullable: true })
  whenCreated: Date | null;

  @Field({ nullable: true })
  whenUpdated: Date | null;
}
