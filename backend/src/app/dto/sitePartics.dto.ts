import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { ResponseDto } from './response/response.dto';
import { IsDate, IsString } from 'class-validator';
import {
  ChangeAuditEntityDTO,
  ChangeAuditObjectTypeDTO,
} from './changeAuditEntity.dto';

@ObjectType()
export class SiteParticsResponse extends ResponseDto {
  @Field(() => [SiteParticsDto], { nullable: true })
  data: SiteParticsDto[] | null;
}

@ObjectType()
export class SiteParticsDto extends ChangeAuditObjectTypeDTO {
  @Field()
  particRoleId: string;

  @Field()
  @IsString()
  id: string;

  @Field()
  @IsString()
  psnorgId: string;

  @Field()
  siteId: string;

  @Field()
  @IsDate()
  effectiveDate: Date;

  @Field({ nullable: true })
  @IsDate()
  endDate: Date | null;

  @Field({ nullable: true })
  @IsString()
  note: string | null;

  @Field()
  @IsString()
  displayName: string;

  @Field({ nullable: true })
  organizationName?: string | null;

  @Field({ nullable: true })
  location?: string | null;

  @Field()
  @IsString()
  prCode: string;

  @Field()
  @IsString()
  description: string;
}

@InputType()
export class SiteParticsInputDto extends ChangeAuditEntityDTO {
  @Field()
  particRoleId: string;

  @Field()
  @IsString()
  id: string;

  @Field()
  @IsString()
  psnorgId: string;

  @Field({ nullable: true })
  @IsString()
  siteId?: string | null;

  @Field()
  @IsDate()
  effectiveDate: Date;

  @Field({ nullable: true })
  @IsDate()
  endDate: Date | null;

  @Field({ nullable: true })
  @IsString()
  note: string | null;

  @Field()
  @IsString()
  displayName: string;

  @Field({ nullable: true })
  organizationName?: string | null;

  @Field({ nullable: true })
  location?: string | null;

  @Field()
  @IsString()
  prCode: string;

  @Field()
  @IsString()
  description: string;
}
