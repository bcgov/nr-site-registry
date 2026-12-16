import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { Sites } from './sites.entity';

@ObjectType()
@Index('sitereg_bco', ['regFlag', 'siteId'], {})
@Index('site_registry_pkey', ['siteId'], { unique: true })
@Entity('site_registry')
export class SiteRegistry {
  @Field()
  @Column('bigint', { primary: true, name: 'site_id' })
  siteId: string;

  @Field({ nullable: true })
  @Column('smallint', { name: 'reg_flag', nullable: true })
  regFlag: number | null;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'reg_userid',
    nullable: true,
    length: 16,
  })
  regUserid: string | null;

  @Field({ nullable: true })
  @Column('timestamp without time zone', {
    name: 'init_approval_date',
    nullable: true,
  })
  initApprovalDate: Date | null;

  @Field({ nullable: true })
  @Column('timestamp without time zone', {
    name: 'last_approval_date',
    nullable: true,
  })
  lastApprovalDate: Date | null;

  @Field({ nullable: true })
  @Column('timestamp without time zone', {
    name: 'tombstone_date',
    nullable: true,
  })
  tombstoneDate: Date | null;

  @OneToOne(() => Sites, (sites) => sites.siteRegistry)
  @JoinColumn([{ name: 'site_id', referencedColumnName: 'id' }])
  site: Sites;
}
