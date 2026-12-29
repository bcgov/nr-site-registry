import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemapParcelSrAction1797907200000 implements MigrationInterface {
  name = 'RemapParcelSrAction1797907200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      DECLARE
          schema_name TEXT := 'sites';
          tbl_name    TEXT := 'site_subdivisions';
          updated_public  BIGINT := 0;
          updated_private BIGINT := 0;
      BEGIN
          IF NOT EXISTS (
              SELECT 1
              FROM information_schema.tables
              WHERE table_schema = schema_name
                AND table_name = tbl_name
          ) THEN
              RAISE NOTICE 'Skipped send_to_sr remap: table %.% not found', schema_name, tbl_name;
              RETURN;
          END IF;
          IF NOT EXISTS (
              SELECT 1
              FROM information_schema.columns
              WHERE table_schema = schema_name
                AND table_name = tbl_name
                AND column_name = 'send_to_sr'
          ) OR NOT EXISTS (
              SELECT 1
              FROM information_schema.columns
              WHERE table_schema = schema_name
                AND table_name = tbl_name
                AND column_name = 'sr_action'
          ) THEN
              RAISE NOTICE 'Skipped send_to_sr remap: send_to_sr and/or sr_action missing on %.%',
                  schema_name, tbl_name;
              RETURN;
          END IF;
          UPDATE sites.site_subdivisions
             SET sr_action = 'public'
           WHERE UPPER(TRIM(send_to_sr)) = 'Y'
             AND (sr_action IS NULL OR BTRIM(sr_action) = '');
          GET DIAGNOSTICS updated_public = ROW_COUNT;
          UPDATE sites.site_subdivisions
             SET sr_action = 'private'
           WHERE UPPER(TRIM(send_to_sr)) = 'N'
             AND (sr_action IS NULL OR BTRIM(sr_action) = '');
          GET DIAGNOSTICS updated_private = ROW_COUNT;
          RAISE NOTICE 'send_to_sr remap on sites.site_subdivisions: public=%, private=%',
              updated_public, updated_private;
      END$$;
    `);

    await queryRunner.query(`
      DO $$
      DECLARE
          schema_name TEXT := 'sites';
          updated_count BIGINT := 0;
      BEGIN
          IF NOT EXISTS (
              SELECT 1
              FROM information_schema.tables
              WHERE table_schema = schema_name
                AND table_name = 'subdivisions'
          ) OR NOT EXISTS (
              SELECT 1
              FROM information_schema.tables
              WHERE table_schema = schema_name
                AND table_name = 'site_subdivisions'
          ) THEN
              RAISE NOTICE 'Skipped subdivisions sr_action remap: required tables not found';
              RETURN;
          END IF;
          IF NOT EXISTS (
              SELECT 1
              FROM information_schema.columns
              WHERE table_schema = schema_name
                AND table_name = 'subdivisions'
                AND column_name = 'sr_action'
          ) OR NOT EXISTS (
              SELECT 1
              FROM information_schema.columns
              WHERE table_schema = schema_name
                AND table_name = 'site_subdivisions'
                AND column_name = 'sr_action'
          ) OR NOT EXISTS (
              SELECT 1
              FROM information_schema.columns
              WHERE table_schema = schema_name
                AND table_name = 'site_subdivisions'
                AND column_name = 'subdiv_id'
          ) THEN
              RAISE NOTICE 'Skipped subdivisions sr_action remap: required columns missing';
              RETURN;
          END IF;

          UPDATE sites.subdivisions AS s
             SET sr_action = mapped.sr_action
            FROM (
                  SELECT ss.subdiv_id,
                         CASE
                           WHEN BOOL_OR(ss.sr_action = 'public') THEN 'public'
                           WHEN BOOL_OR(ss.sr_action = 'private') THEN 'private'
                           ELSE NULL
                         END AS sr_action
                    FROM sites.site_subdivisions ss
                   GROUP BY ss.subdiv_id
                 ) mapped
           WHERE s.id = mapped.subdiv_id
             AND mapped.sr_action IS NOT NULL
             AND (s.sr_action IS NULL OR BTRIM(s.sr_action) = '');
          GET DIAGNOSTICS updated_count = ROW_COUNT;
          RAISE NOTICE 'subdivisions sr_action remap from site_subdivisions: updated=%',
              updated_count;
      END$$;
    `);
  }

  public async down(): Promise<void> {
    // Data backfill only; previously empty sr_action values are not restored.
  }
}
