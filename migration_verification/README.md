## Introduction

This code can be used to verify the count of records in each table once the data is migrated from Oracle to Postgres. It also includes a Postgres-only parcel SR parity check for `send_to_sr` versus `sr_action`.


## How to run

### Usage:

Please make sure the source and destination connection string are updated in the .env before running the script.

Run the table-count script from the command prompt with:

```
npx ts-node compareData.ts

```

### Parcel SR parity

After migration remap or the parcel `sr_action` TypeORM backfill, check that parcel release flags match:

```
npx ts-node checkParcelSrParity.ts
```

Limit the check to specific sites:

```
npx ts-node checkParcelSrParity.ts --site-ids 30438,30439,28009
```

Or run the SRS-1765 example sites:

```
npx ts-node checkParcelSrParity.ts --story-sites
```

Story site IDs: `30438, 30439, 28009, 19270, 9410, 9527, 30194, 29838, 28504, 2421, 9539, 4887`.

The parcel check uses only the Postgres connection settings (`PG_USER`, `PG_HOST`, `PG_DB`, `PG_PASSWORD`, `PG_PORT`). It fails when:

- `send_to_sr = 'Y'` and `sr_action` is not `public`
- `send_to_sr = 'N'` and `sr_action` is `public`, null, or empty
- any parcel `sr_action` is still null or empty
