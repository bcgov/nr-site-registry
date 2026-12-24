import * as dotenv from 'dotenv';
dotenv.config();
const { Client } = require('pg');

const STORY_SITE_IDS = [
  30438, 30439, 28009, 19270, 9410, 9527, 30194, 29838, 28504, 2421, 9539, 4887,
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
        throw new Error('--site-ids requires a comma-separated list of site IDs');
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

function siteFilterSql(siteIds: number[] | null, alias = 'ss'): string {
  if (!siteIds) {
    return '';
  }
  return ` AND ${alias}.site_id = ANY($1::bigint[])`;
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

  const releasedMismatchSql = `
    SELECT COUNT(*)::int AS count
      FROM sites.site_subdivisions ss
     WHERE UPPER(TRIM(ss.send_to_sr)) = 'Y'
       AND COALESCE(BTRIM(ss.sr_action), '') <> 'public'
       ${siteFilterSql(options.siteIds)}
  `;
  const withheldMismatchSql = `
    SELECT COUNT(*)::int AS count
      FROM sites.site_subdivisions ss
     WHERE UPPER(TRIM(ss.send_to_sr)) = 'N'
       AND (
         ss.sr_action IS NULL
         OR BTRIM(ss.sr_action) = ''
         OR ss.sr_action = 'public'
       )
       ${siteFilterSql(options.siteIds)}
  `;
  const emptySrActionSql = `
    SELECT COUNT(*)::int AS count
      FROM sites.site_subdivisions ss
     WHERE (
         ss.sr_action IS NULL
         OR BTRIM(ss.sr_action) = ''
       )
       ${siteFilterSql(options.siteIds)}
  `;
  const sampleMismatchSql = `
    SELECT ss.site_id,
           ss.site_subdiv_id,
           s.pid,
           s.pin,
           ss.send_to_sr,
           ss.sr_action
      FROM sites.site_subdivisions ss
      LEFT JOIN sites.subdivisions s
        ON s.id = ss.subdiv_id
     WHERE (
            (UPPER(TRIM(ss.send_to_sr)) = 'Y' AND COALESCE(BTRIM(ss.sr_action), '') <> 'public')
         OR (UPPER(TRIM(ss.send_to_sr)) = 'N' AND (
               ss.sr_action IS NULL
               OR BTRIM(ss.sr_action) = ''
               OR ss.sr_action = 'public'
            ))
         OR ss.sr_action IS NULL
         OR BTRIM(ss.sr_action) = ''
     )
       ${siteFilterSql(options.siteIds)}
     ORDER BY ss.site_id, ss.site_subdiv_id
     LIMIT 50
  `;

  const releasedMismatches = await queryCount(
    releasedMismatchSql,
    options.siteIds,
  );
  const withheldMismatches = await queryCount(
    withheldMismatchSql,
    options.siteIds,
  );
  const emptySrAction = await queryCount(emptySrActionSql, options.siteIds);
  const samples = await queryRows(sampleMismatchSql, options.siteIds);

  console.log('Parcel SR parity check');
  console.log(
    options.siteIds
      ? `Site filter: ${options.siteIds.join(', ')}`
      : 'Site filter: all sites',
  );
  console.log(
    `send_to_sr=Y but sr_action is not public: ${releasedMismatches}`,
  );
  console.log(
    `send_to_sr=N but sr_action is public, null, or empty: ${withheldMismatches}`,
  );
  console.log(`empty site_subdivisions.sr_action: ${emptySrAction}`);

  if (samples.length > 0) {
    console.log('\nSample mismatches (up to 50):');
    for (const row of samples) {
      console.log(
        `site=${row.site_id} site_subdiv_id=${row.site_subdiv_id} pid=${row.pid ?? ''} pin=${row.pin ?? ''} send_to_sr=${row.send_to_sr} sr_action=${row.sr_action ?? ''}`,
      );
    }
  }

  const failed =
    releasedMismatches > 0 || withheldMismatches > 0 || emptySrAction > 0;
  if (failed) {
    process.exitCode = 1;
    console.log('\nParcel SR parity check failed.');
  } else {
    console.log('\nParcel SR parity check passed.');
  }
}

main()
  .catch((error) => {
    console.error('Parcel SR parity check failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pgClient.end().catch(() => undefined);
  });
