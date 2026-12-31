import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { ResponseDto } from './response/response.dto';
import { IsDate, IsString } from 'class-validator';
import { ChangeAuditType } from './changeAuditEntity.dto';

@ObjectType()
export class SiteParticsResponse extends ResponseDto {
  @Field(() => [SiteParticsDto], { nullable: true })
  data: SiteParticsDto[] | null;
}

@InputType({ isAbstract: true })
@ObjectType({ isAbstract: true })
export class SiteParticsFields extends ChangeAuditType {
  @Field()
  particRoleId: string;

  @Field()
  @IsString()
  id: string;

  @Field()
  @IsString()
  psnorgId: string;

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

@ObjectType()
export class SiteParticsDto extends SiteParticsFields {
  @Field()
  siteId: string;
}

@InputType()
export class SiteParticsInputDto extends SiteParticsFields {
  @Field({ nullable: true })
  @IsString()
  siteId?: string | null;
}
