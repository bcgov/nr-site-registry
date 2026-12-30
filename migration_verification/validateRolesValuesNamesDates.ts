import * as dotenv from 'dotenv';
dotenv.config();
const { Client } = require('pg');

const STORY_SITE_IDS = [
  30451, 2453, 25994, 11093, 23655, 23665, 26546, 36, 14000, 9457, 26356, 9930,
];

const pgClient = new Client({
  user: process.env.PG_USER,
  host: process.env.PG_HOST || 'localhost',
  database: process.env.PG_DB,
  password: process.env.PG_PASSWORD,
  port: Number(process.env.PG_PORT) || 5432,
});

type CliOptions = {
  siteIds: number[] | null;
};

function parseArgs(argv: string[]): CliOptions {
  const siteIds: number[] = [];
  let useStorySites = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg) {
      continue;
    }
    if (arg === '--story-sites') {
      useStorySites = true;
      continue;
    }
    if (arg === '--site-ids') {
      const raw = argv[i + 1];
      if (!raw) {
        throw new Error(
          '--site-ids requires a comma-separated list of site IDs',
        );
      }
      siteIds.push(
        ...raw
          .split(',')
          .map((value) => Number(value.trim()))
          .filter((value) => Number.isFinite(value)),
      );
      i += 1;
      continue;
    }
    if (/^\d+$/.test(arg)) {
      siteIds.push(Number(arg));
    }
  }

  if (useStorySites) {
    siteIds.push(...STORY_SITE_IDS);
  }

  const uniqueSiteIds = [...new Set(siteIds)];
  return { siteIds: uniqueSiteIds.length > 0 ? uniqueSiteIds : null };
}

function siteFilter(siteIds: number[] | null, columnExpr: string): string {
  if (!siteIds) {
    return '';
  }
  return ` AND ${columnExpr} = ANY($1::bigint[])`;
}

async function queryCount(
  sql: string,
  siteIds: number[] | null,
): Promise<number> {
  const result = siteIds
    ? await pgClient.query(sql, [siteIds])
    : await pgClient.query(sql);
  return Number(result.rows[0]?.count ?? 0);
}

async function queryRows(sql: string, siteIds: number[] | null) {
  const result = siteIds
    ? await pgClient.query(sql, [siteIds])
    : await pgClient.query(sql);
  return result.rows;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  await pgClient.connect();

  console.log('SRS-1762 Validation: Roles, Values, Names, and Dates');
  console.log(
    options.siteIds
      ? `Site filter: ${options.siteIds.join(', ')}`
      : 'Site filter: all sites',
  );

  let failures = 0;

  // A. Participant Role Mapping
  const unmappedPrCodes = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.site_partic_roles spr
       JOIN sites.site_partics sp ON sp.id = spr.sp_id
       LEFT JOIN sites.partic_role_cd prc ON prc.code = spr.pr_code
      WHERE prc.code IS NULL
        ${siteFilter(options.siteIds, 'sp.site_id')}`,
    options.siteIds,
  );
  const unmappedEprCodes = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.event_partics ep
       JOIN sites.events e ON e.id = ep.event_id
       LEFT JOIN sites.event_partic_role_cd eprc ON eprc.code = ep.epr_code
      WHERE eprc.code IS NULL
        ${siteFilter(options.siteIds, 'e.site_id')}`,
    options.siteIds,
  );
  const deprecatedSiteRoles = await queryRows(
    `SELECT spr.pr_code, prc.description, COUNT(*)::int AS count
       FROM sites.site_partic_roles spr
       JOIN sites.site_partics sp ON sp.id = spr.sp_id
       JOIN sites.partic_role_cd prc ON prc.code = spr.pr_code
      WHERE spr.pr_code IN ('DOC', 'NOT')
        ${siteFilter(options.siteIds, 'sp.site_id')}
      GROUP BY spr.pr_code, prc.description
      ORDER BY spr.pr_code`,
    options.siteIds,
  );
  const participantRoleSrMismatches = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.site_partic_roles spr
       JOIN sites.site_partics sp ON sp.id = spr.sp_id
      WHERE sp.sr_action = 'public'
        AND COALESCE(BTRIM(spr.sr_action), '') <> 'public'
        ${siteFilter(options.siteIds, 'sp.site_id')}`,
    options.siteIds,
  );

  console.log('\n[A] Participant Role Mapping');
  console.log(`  unmapped site_partic_roles.pr_code: ${unmappedPrCodes}`);
  console.log(`  unmapped event_partics.epr_code: ${unmappedEprCodes}`);
  console.log(
    `  site_partics=public but role sr_action!=public (for review): ${participantRoleSrMismatches}`,
  );
  if (deprecatedSiteRoles.length > 0) {
    console.log('  legacy (DO NOT USE) site participant roles (for review):');
    for (const row of deprecatedSiteRoles) {
      console.log(`    ${row.pr_code} (${row.description}): ${row.count}`);
    }
  }
  if (unmappedPrCodes > 0 || unmappedEprCodes > 0) {
    failures += 1;
  }

  // B. Document Authorship and Participant Relationships
  const unmappedDprCodes = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.site_doc_partics sdp
       JOIN sites.site_docs sd ON sd.id = sdp.sdoc_id
       LEFT JOIN sites.doc_partic_role_cd dprc ON dprc.code = sdp.dpr_code
      WHERE dprc.code IS NULL
        AND sd.who_deleted IS NULL AND sd.when_deleted IS NULL
        AND sdp.who_deleted IS NULL AND sdp.when_deleted IS NULL
        ${siteFilter(options.siteIds, 'sd.site_id')}`,
    options.siteIds,
  );
  const docRoleBreakdown = await queryRows(
    `SELECT sdp.dpr_code, dprc.description, COUNT(*)::int AS count
       FROM sites.site_doc_partics sdp
       JOIN sites.site_docs sd ON sd.id = sdp.sdoc_id
       JOIN sites.doc_partic_role_cd dprc ON dprc.code = sdp.dpr_code
      WHERE sd.who_deleted IS NULL AND sd.when_deleted IS NULL
        AND sdp.who_deleted IS NULL AND sdp.when_deleted IS NULL
        ${siteFilter(options.siteIds, 'sd.site_id')}
      GROUP BY sdp.dpr_code, dprc.description
      ORDER BY count DESC`,
    options.siteIds,
  );
  const docsWithMultiPartics = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM (
         SELECT sdp.sdoc_id
           FROM sites.site_doc_partics sdp
           JOIN sites.site_docs sd ON sd.id = sdp.sdoc_id
          WHERE sd.who_deleted IS NULL AND sd.when_deleted IS NULL
            AND sdp.who_deleted IS NULL AND sdp.when_deleted IS NULL
            ${siteFilter(options.siteIds, 'sd.site_id')}
          GROUP BY sdp.sdoc_id
         HAVING COUNT(*) > 1
       ) multi`,
    options.siteIds,
  );
  const docsWithoutAuthor = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.site_docs sd
      WHERE sd.who_deleted IS NULL AND sd.when_deleted IS NULL
        ${siteFilter(options.siteIds, 'sd.site_id')}
        AND EXISTS (
          SELECT 1 FROM sites.site_doc_partics sdp
           WHERE sdp.sdoc_id = sd.id
             AND sdp.who_deleted IS NULL AND sdp.when_deleted IS NULL
        )
        AND NOT EXISTS (
          SELECT 1 FROM sites.site_doc_partics sdp
           WHERE sdp.sdoc_id = sd.id
             AND sdp.dpr_code IN ('ATH', 'CATH')
             AND sdp.who_deleted IS NULL AND sdp.when_deleted IS NULL
        )`,
    options.siteIds,
  );

  console.log('\n[B] Document Authorship and Participant Relationships');
  console.log(`  unmapped site_doc_partics.dpr_code: ${unmappedDprCodes}`);
  console.log(
    `  documents with multiple participants: ${docsWithMultiPartics}`,
  );
  console.log(
    `  documents with non-author participants only (no ATH/CATH): ${docsWithoutAuthor}`,
  );
  for (const row of docRoleBreakdown) {
    console.log(`    ${row.dpr_code} (${row.description}): ${row.count}`);
  }
  if (unmappedDprCodes > 0) {
    failures += 1;
  }

  // C. Participant and Organization Names & Locations
  const missingParticipantNames = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM (
         SELECT sp.psnorg_id, sp.site_id FROM sites.site_partics sp
         UNION ALL
         SELECT ep.psnorg_id, e.site_id FROM sites.event_partics ep JOIN sites.events e ON e.id = ep.event_id
         UNION ALL
         SELECT sdp.psnorg_id, sd.site_id FROM sites.site_doc_partics sdp JOIN sites.site_docs sd ON sd.id = sdp.sdoc_id
          WHERE sd.who_deleted IS NULL AND sd.when_deleted IS NULL
            AND sdp.who_deleted IS NULL AND sdp.when_deleted IS NULL
       ) p
       LEFT JOIN sites.people_orgs po ON po.id = p.psnorg_id
      WHERE (po.id IS NULL OR po.display_name IS NULL OR BTRIM(po.display_name) = '')
        ${siteFilter(options.siteIds, 'p.site_id')}`,
    options.siteIds,
  );
  const locationMissingFromDisplay = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.people_orgs po
      WHERE po.location IS NOT NULL
        AND BTRIM(po.location) <> ''
        AND po.display_name NOT ILIKE '%' || BTRIM(po.location) || '%'`,
    null,
  );
  const notationParticsAddressStats = await queryRows(
    `SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (
          WHERE EXISTS (
            SELECT 1 FROM sites.sis_addresses sa WHERE sa.psnorg_id = ep.psnorg_id
          )
        )::int AS with_sis_address,
        COUNT(*) FILTER (
          WHERE po.location IS NOT NULL AND BTRIM(po.location) <> ''
        )::int AS with_po_location
       FROM sites.event_partics ep
       JOIN sites.events e ON e.id = ep.event_id
       JOIN sites.people_orgs po ON po.id = ep.psnorg_id
      WHERE 1 = 1
        ${siteFilter(options.siteIds, 'e.site_id')}`,
    options.siteIds,
  );

  console.log('\n[C] Participant and Organization Names & Locations');
  console.log(
    `  participants missing people_orgs or blank display_name: ${missingParticipantNames}`,
  );
  console.log(
    `  people_orgs.location omitted from display_name: ${locationMissingFromDisplay}`,
  );
  if (notationParticsAddressStats[0]) {
    const stats = notationParticsAddressStats[0];
    console.log(
      `  notation participants: total=${stats.total}, with_sis_address=${stats.with_sis_address}, with_po_location=${stats.with_po_location}`,
    );
  }
  if (missingParticipantNames > 0 || locationMissingFromDisplay > 0) {
    failures += 1;
  }

  // D. Date Mapping and Accuracy
  const parcelDateStats = await queryRows(
    `SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE ss.date_noted IS NULL)::int AS null_ss_date_noted,
        COUNT(*) FILTER (WHERE ss.date_noted::date IS DISTINCT FROM s.date_noted::date)::int AS calendar_diff_from_subdivisions,
        COUNT(*) FILTER (WHERE ss.date_noted::time <> '00:00:00')::int AS non_midnight_ss_date_noted,
        COUNT(*) FILTER (WHERE EXTRACT(HOUR FROM ss.date_noted) >= 16)::int AS evening_hours_ss_date_noted
       FROM sites.site_subdivisions ss
       JOIN sites.subdivisions s ON s.id = ss.subdiv_id
      WHERE 1 = 1
        ${siteFilter(options.siteIds, 'ss.site_id')}`,
    options.siteIds,
  );

  console.log('\n[D] Date Mapping and Accuracy (Parcel Date Noted)');
  if (parcelDateStats[0]) {
    const d = parcelDateStats[0];
    console.log(`  total site_subdivisions: ${d.total}`);
    console.log(`  null site_subdivisions.date_noted: ${d.null_ss_date_noted}`);
    console.log(
      `  site_subdivisions.date_noted differs from subdivisions.date_noted (calendar date): ${d.calendar_diff_from_subdivisions}`,
    );
    console.log(
      `  non-midnight timestamps in site_subdivisions.date_noted: ${d.non_midnight_ss_date_noted} (evening >=16:00: ${d.evening_hours_ss_date_noted})`,
    );
  }

  // E. Coded Values and Land Use Lineage
  const unmappedLandHistories = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.land_histories lh
       LEFT JOIN sites.land_use_cd luc ON luc.code = lh.lut_code
      WHERE luc.code IS NULL
        ${siteFilter(options.siteIds, 'lh.site_id')}`,
    options.siteIds,
  );
  const unmappedProfileLandUses = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.site_profile_land_uses splu
       LEFT JOIN sites.land_use_cd luc ON luc.code = splu.lut_code
      WHERE luc.code IS NULL
        ${siteFilter(options.siteIds, 'splu.site_id')}`,
    options.siteIds,
  );
  const unmappedEventTypes = await queryCount(
    `SELECT COUNT(*)::int AS count
       FROM sites.events e
       LEFT JOIN sites.event_type_cd et
         ON et.code = e.etyp_code AND et.ecls_code = e.ecls_code
      WHERE et.code IS NULL
        ${siteFilter(options.siteIds, 'e.site_id')}`,
    options.siteIds,
  );
  const profileLandHistoryLineage = await queryRows(
    `SELECT
        COUNT(*)::int AS total_lh,
        COUNT(*) FILTER (WHERE lh.site_profile = 'Y')::int AS from_site_profile,
        COUNT(*) FILTER (
          WHERE lh.site_profile = 'Y'
            AND NOT EXISTS (
              SELECT 1 FROM sites.site_profile_land_uses splu
               WHERE splu.site_id = lh.site_id AND splu.lut_code = lh.lut_code
            )
        )::int AS site_profile_flag_without_splu
       FROM sites.land_histories lh
      WHERE 1 = 1
        ${siteFilter(options.siteIds, 'lh.site_id')}`,
    options.siteIds,
  );

  console.log('\n[E] Coded Values and Land Use Lineage');
  console.log(`  unmapped land_histories.lut_code: ${unmappedLandHistories}`);
  console.log(
    `  unmapped site_profile_land_uses.lut_code: ${unmappedProfileLandUses}`,
  );
  console.log(
    `  unmapped events (ecls_code, etyp_code): ${unmappedEventTypes}`,
  );
  if (profileLandHistoryLineage[0]) {
    const l = profileLandHistoryLineage[0];
    console.log(
      `  land_histories: total=${l.total_lh}, from_site_profile=${l.from_site_profile}, site_profile_flag_without_splu=${l.site_profile_flag_without_splu}`,
    );
  }
  if (
    unmappedLandHistories > 0 ||
    unmappedProfileLandUses > 0 ||
    unmappedEventTypes > 0
  ) {
    failures += 1;
  }

  if (failures > 0) {
    process.exitCode = 1;
    console.log(
      `\nSRS-1762 validation failed (${failures} section(s) with unmapped or missing authoritative data).`,
    );
  } else {
    console.log('\nSRS-1762 validation passed.');
  }
}

main()
  .catch((error) => {
    console.error('SRS-1762 validation failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pgClient.end().catch(() => undefined);
  });
