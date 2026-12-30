import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { ResponseDto } from './response/response.dto';
import { IsOptional, IsString } from 'class-validator';
import {
  ChangeAuditEntityDTO,
  ChangeAuditObjectTypeDTO,
} from './changeAuditEntity.dto';

@ObjectType()
export class DocumentResponse extends ResponseDto {
  @Field(() => [DocumentDto], { nullable: true })
  data: DocumentDto[] | null;
}

@ObjectType()
export class DocumentParticipantDto extends ChangeAuditObjectTypeDTO {
  @Field()
  @IsString()
  docParticId: string;

  @Field()
  @IsString()
  psnorgId: string;

  @Field()
  @IsString()
  displayName: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  organizationName?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  location?: string | null;

  @Field()
  @IsString()
  dprCode: string;

  @Field()
  @IsString()
  roleDescription: string;
}

@InputType()
export class DocumentParticipantInputDTO extends ChangeAuditEntityDTO {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  docParticId?: string | null;

  @Field()
  @IsString()
  psnorgId: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  displayName?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  organizationName?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  location?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  dprCode?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  roleDescription?: string | null;
}

@ObjectType()
export class DocumentDto extends ChangeAuditObjectTypeDTO {
  @Field()
  @IsString()
  id: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  docParticId: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  psnorgId: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  displayName: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  organizationName?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  location?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  dprCode?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  roleDescription?: string | null;

  @Field(() => [DocumentParticipantDto], { nullable: true })
  documentParticipants?: DocumentParticipantDto[] | null;

  @Field()
  @IsString()
  siteId: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  submissionDate: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  documentDate?: string | null;

  @Field()
  @IsString()
  title: string;

  @Field({ nullable: true })
  bucketId: string | null;

  @Field({ nullable: true })
  objectId: string | null;

  @Field()
  whenCreated: Date;

  @Field({ nullable: true })
  whenUpdated: Date | null;
}

@InputType()
export class DocumentInputDTO extends ChangeAuditEntityDTO {
  @Field()
  @IsString()
  id: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  docParticId?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  psnorgId?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  displayName?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  organizationName?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  location?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  dprCode?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  roleDescription?: string | null;

  @Field(() => [DocumentParticipantInputDTO], { nullable: true })
  documentParticipants?: DocumentParticipantInputDTO[] | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  siteId?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  submissionDate?: string | null;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  documentDate?: string | null;

  @Field()
  @IsString()
  title: string;

  @Field({ nullable: true })
  bucketId?: string;

  @Field({ nullable: true })
  objectId?: string;
}
