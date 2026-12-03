import { Field, ObjectType } from '@nestjs/graphql';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Events } from './events.entity';
import { LandHistories } from './landHistories.entity';
import { Mailout } from './mailout.entity';
import { SiteAssocs } from './siteAssocs.entity';
import { SiteDocs } from './siteDocs.entity';
import { SitePartics } from './sitePartics.entity';
import { SiteProfiles } from './siteProfiles.entity';
import { SiteSubdivisions } from './siteSubdivisions.entity';
import { BceRegionCd } from './bceRegionCd.entity';
import { ClassificationCd } from './classificationCd.entity';
import { SiteRiskCd } from './siteRiskCd.entity';
import { SiteStatusCd } from './siteStatusCd.entity';
import { SiteCrownLandContaminated } from './siteCrownLandContaminated.entity';
import { RecentViews } from './recentViews.entity';
import { Snapshots } from './snapshots.entity';
import { Cart } from './cart.entity';
import { FolioContents } from './folioContents.entity';
import { ChangeAuditEntity } from './changeAuditEntity';
import { SiteRegistry } from './siteRegistry.entity';
// import { loggerMiddleware } from '../resolvers/site/site.resolver';

@ObjectType()
@Index('site_bco', ['bcerCode', 'classCode', 'id', 'sstCode'], {})
@Index('site_responsibility_o_frgn', ['bcerCode'], {})
@Index('site_classification', ['classCode'], {})
@Index('site_geom_ddx', ['geometry'], {})
@Index('sites_pkey', ['id'], { unique: true })
@Index('site_risk_is', ['siteRiskCode'], {})
@Index('site_described_by_frgn', ['sstCode'], {})
@Index('sites_victoria_file_no_key', ['victoriaFileNo'], { unique: true })
@Entity('sites')
export class Sites extends ChangeAuditEntity {
  @Field()
  @Column('bigint', { primary: true, name: 'id' })
  id: string;

  @Field()
  @Column('character varying', { name: 'bcer_code', length: 6 })
  bcerCode: string;

  @Field()
  @Column('character varying', { name: 'sst_code', length: 6 })
  sstCode: string;

  @Field()
  @Column('character varying', { name: 'common_name', length: 40 })
  commonName: string;

  @Field()
  @Column('character varying', { name: 'addr_type', length: 7 })
  addrType: string;

  @Field()
  @Column('character varying', { name: 'addr_line_1', length: 50 })
  addrLine_1: string;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'addr_line_2',
    nullable: true,
    length: 50,
  })
  addrLine_2: string | null;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'addr_line_3',
    nullable: true,
    length: 50,
  })
  addrLine_3: string | null;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'addr_line_4',
    nullable: true,
    length: 50,
  })
  addrLine_4: string | null;

  @Field()
  @Column('character varying', { name: 'city', length: 30 })
  city: string;

  @Field()
  @Column('character varying', { name: 'prov_state', length: 2 })
  provState: string;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'postal_code',
    nullable: true,
    length: 10,
  })
  postalCode: string | null;

  @Field({ nullable: true })
  @Column('double precision', { name: 'latdeg', nullable: true })
  latdeg: number | null;

  @Field({ nullable: true })
  @Column('double precision', {
    name: 'longdeg',
    nullable: true,
    transformer: {
      // Convert positive longdeg values into negative (and therefore valid BC coordinates)
      // In this context, `from` runs when reading from the database.
      from: (value) => (value !== null && value > 0 ? -value : value),
      to: (value) => value,
    },
  })
  longdeg: number | null;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'victoria_file_no',
    nullable: true,
    unique: true,
    length: 40,
  })
  victoriaFileNo: string | null;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'regional_file_no',
    nullable: true,
    length: 40,
  })
  regionalFileNo: string | null;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'class_code',
    nullable: true,
    length: 6,
  })
  classCode: string | null;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'general_description',
    nullable: true,
    length: 255,
  })
  generalDescription: string | null;

  @Field()
  @Column('character varying', { name: 'who_created', length: 30 })
  whoCreated: string;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'who_updated',
    nullable: true,
    length: 30,
  })
  whoUpdated: string | null;

  @Field()
  @Column('timestamp without time zone', { name: 'when_created' })
  whenCreated: Date;

  @Field({ nullable: true })
  @Column('timestamp without time zone', {
    name: 'when_updated',
    nullable: true,
  })
  whenUpdated: Date | null;

  @Field({ nullable: true })
  @Column('character varying', {
    name: 'who_deleted',
    nullable: true,
    length: 255,
  })
  whoDeleted: string | null;

  @Field({ nullable: true })
  @Column('timestamp without time zone', {
    name: 'when_deleted',
    nullable: true,
  })
  whenDeleted: Date | null;

  //Make this nullable because we are not using it anymore and keeing it for historical data
  @Field({ nullable: true })
  @Column('smallint', { name: 'rwm_flag', nullable: true })
  rwmFlag?: number | null;

  //Make this nullable because we are not using it anymore and keeing it for historical data
  @Field({ nullable: true })
  @Column('smallint', { name: 'rwm_general_desc_flag', nullable: true })
  rwmGeneralDescFlag?: number | null;

  @Field({ nullable: true })
  @Column('character', {
    name: 'consultant_submitted',
    nullable: true,
    length: 1,
  })
  consultantSubmitted: string | null;

  @Field({ nullable: true })
  @Column('smallint', { name: 'long_degrees', nullable: true })
  longDegrees: number | null;

  @Field({ nullable: true })
  @Column('smallint', { name: 'long_minutes', nullable: true })
  longMinutes: number | null;

  @Field({ nullable: true })
  @Column('numeric', {
    name: 'long_seconds',
    nullable: true,
    precision: 4,
    scale: 2,
  })
  longSeconds: number | null;

  @Field({ nullable: true })
  @Column('smallint', { name: 'lat_degrees', nullable: true })
  latDegrees: number | null;

  @Field({ nullable: true })
  @Column('smallint', { name: 'lat_minutes', nullable: true })
  latMinutes: number | null;

  @Field({ nullable: true })
  @Column('numeric', {
    name: 'lat_seconds',
    nullable: true,
    precision: 4,
    scale: 2,
  })
  latSeconds: number | null;

  @Field()
  @Column('character varying', {
    name: 'sr_status',
    length: 1,
    default: () => "'Y'",
  })
  srStatus: string;

  @Field()
  @Column('character varying', { name: 'latlong_reliability_flag', length: 12 })
  latlongReliabilityFlag: string;

  @Field()
  @Column('character varying', {
    name: 'site_risk_code',
    length: 6,
    default: () => "'UNC'",
  })
  siteRiskCode: string;

  @Field({ nullable: true })
  @Column('geometry', { name: 'geometry', nullable: true })
  geometry: string | null;

  @Field(() => [Events])
  @OneToMany(() => Events, (events) => events.site)
  events: Events[];

  @Field(() => [LandHistories])
  @OneToMany(() => LandHistories, (landHistories) => landHistories.site)
  landHistories: LandHistories[];

  @Field(() => [Mailout])
  @OneToMany(() => Mailout, (mailout) => mailout.site)
  mailouts: Mailout[];

  @Field(() => [SiteAssocs])
  @OneToMany(() => SiteAssocs, (siteAssocs) => siteAssocs.site)
  siteAssocs: SiteAssocs[];

  @Field(() => [SiteAssocs])
  @OneToMany(() => SiteAssocs, (siteAssocs) => siteAssocs.siteIdAssociatedWith2)
  siteAssocs2: SiteAssocs[];

  @Field(() => [SiteDocs])
  @OneToMany(() => SiteDocs, (siteDocs) => siteDocs.site)
  siteDocs: SiteDocs[];

  @Field(() => [SitePartics])
  @OneToMany(() => SitePartics, (sitePartics) => sitePartics.site)
  sitePartics: SitePartics[];

  @Field(() => [SiteProfiles])
  @OneToMany(() => SiteProfiles, (siteProfiles) => siteProfiles.site)
  siteProfiles: SiteProfiles[];

  @Field(() => SiteSubdivisions)
  @OneToMany(
    () => SiteSubdivisions,
    (siteSubdivisions) => siteSubdivisions.site,
  )
  siteSubdivisions: SiteSubdivisions[];

  @Field(() => BceRegionCd, { nullable: true })
  @ManyToOne(() => BceRegionCd, (bceRegionCd) => bceRegionCd.sites)
  @JoinColumn([{ name: 'bcer_code', referencedColumnName: 'code' }])
  bcerCode2: BceRegionCd | null;

  @Field(() => ClassificationCd)
  @ManyToOne(
    () => ClassificationCd,
    (classificationCd) => classificationCd.sites,
  )
  @JoinColumn([{ name: 'class_code', referencedColumnName: 'code' }])
  classCode2: ClassificationCd;

  @Field(() => SiteRiskCd)
  @ManyToOne(() => SiteRiskCd, (siteRiskCd) => siteRiskCd.sites)
  @JoinColumn([{ name: 'site_risk_code', referencedColumnName: 'code' }])
  siteRiskCode2: SiteRiskCd;

  @Field(() => SiteStatusCd)
  @ManyToOne(() => SiteStatusCd, (siteStatusCd) => siteStatusCd.sites)
  @JoinColumn([{ name: 'sst_code', referencedColumnName: 'code' }])
  sstCode2: SiteStatusCd;

  @Field(() => SiteCrownLandContaminated)
  @OneToOne(
    () => SiteCrownLandContaminated,
    (siteCrownLandContaminated) => siteCrownLandContaminated.sites,
  )
  siteCrownLandContaminated: SiteCrownLandContaminated;

  @Field(() => SiteRegistry, { nullable: true })
  @OneToOne(() => SiteRegistry, (siteRegistry) => siteRegistry.site)
  siteRegistry: SiteRegistry | null;

  @Field(() => [RecentViews], { nullable: true })
  @OneToMany(() => RecentViews, (recentViews) => recentViews.site)
  recentViewedSites: RecentViews[];

  @Field(() => [Cart], { nullable: true })
  @OneToMany(() => Cart, (cart) => cart.site)
  cart: Cart[];

  @Field(() => [FolioContents], { nullable: true })
  @OneToMany(() => FolioContents, (folio) => folio.site)
  folioContents: FolioContents[];

  @OneToMany(() => Snapshots, (snapshots) => snapshots.site)
  snapshots: Snapshots[];
}
