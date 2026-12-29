DO $$
DECLARE
    tbl RECORD;
    check_column  TEXT := 'rwm_flag';    -- column to check
    match_value   TEXT := '50';          -- value to match
    schema_name   TEXT := 'sites';       -- schema name
    update_column TEXT := 'sr_action';   -- column to update
    sql_cmd TEXT;
    updated_count BIGINT;
BEGIN
    FOR tbl IN
        SELECT table_schema, table_name
        FROM information_schema.columns
        WHERE column_name = check_column
          AND table_schema = schema_name
    LOOP
        -- Only proceed if the update column exists in this table
        IF EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = tbl.table_schema
              AND table_name   = tbl.table_name
              AND column_name  = update_column
        ) THEN
            -- Build UPDATE: compare match_value against split tokens, cast to int[]
            sql_cmd := format(
                $SQL$
                UPDATE %I.%I
                   SET %I = 'public'
                 WHERE %L::int = ANY(regexp_split_to_array(%I::text, '\s*,\s*')::int[])
                $SQL$,
                tbl.table_schema,
                tbl.table_name,
                update_column,
                match_value,
                check_column
            );

            RAISE NOTICE 'Executing: %', sql_cmd;

            EXECUTE sql_cmd;
            GET DIAGNOSTICS updated_count = ROW_COUNT;

            RAISE NOTICE 'Updated table: %.% | Rows affected: %',
                tbl.table_schema, tbl.table_name, updated_count;
        ELSE
            RAISE NOTICE 'Skipped table (no column %): %.%',
                update_column, tbl.table_schema, tbl.table_name;
        END IF;
    END LOOP;
END$$;

-- Parcel / PID SR release: map legacy send_to_sr -> sr_action.
-- site_subdivisions has no rwm_flag, so the DO block above never updates it.
-- Idempotent and schema-safe: skips if columns/table missing; only fills empty sr_action.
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

-- Keep subdivisions.sr_action aligned with the related site_subdivisions row.
-- Parcel save and SR approval write both tables; migrated subdivisions otherwise stay empty.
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