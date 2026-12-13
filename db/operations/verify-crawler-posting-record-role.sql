\set ON_ERROR_STOP on

BEGIN;

DO $$
DECLARE
    column_name TEXT;
    table_name TEXT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'crawler_writer') THEN
        RAISE EXCEPTION 'crawler_writer role is missing';
    END IF;
    IF EXISTS (
        SELECT 1 FROM pg_roles
        WHERE rolname = 'crawler_writer'
          AND (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls)
    ) THEN
        RAISE EXCEPTION 'crawler_writer has an elevated role attribute';
    END IF;
    IF EXISTS (
        SELECT 1 FROM pg_auth_members
        WHERE member = (SELECT oid FROM pg_roles WHERE rolname = 'crawler_writer')
    ) THEN
        RAISE EXCEPTION 'crawler_writer inherits privileges from another role';
    END IF;
    IF NOT has_database_privilege('crawler_writer', current_database(), 'CONNECT') THEN
        RAISE EXCEPTION 'crawler_writer cannot connect to the current database';
    END IF;
    IF has_database_privilege('crawler_writer', current_database(), 'CREATE')
       OR has_schema_privilege('crawler_writer', 'public', 'CREATE') THEN
        RAISE EXCEPTION 'crawler_writer can create database objects';
    END IF;

    FOREACH column_name IN ARRAY ARRAY[
        'run_id', 'source_code', 'source_item_id', 'title', 'category', 'summary',
        'body', 'source_url', 'facts', 'source_published_at', 'source_updated_at',
        'collected_at', 'processed_at'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.crawler_posting_record', column_name, 'INSERT'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks INSERT on %', column_name;
        END IF;
    END LOOP;

    FOREACH column_name IN ARRAY ARRAY[
        'run_id', 'title', 'category', 'summary', 'body', 'source_url', 'facts',
        'source_published_at', 'source_updated_at', 'collected_at', 'processed_at'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.crawler_posting_record', column_name, 'UPDATE'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks UPDATE on %', column_name;
        END IF;
    END LOOP;

    FOREACH column_name IN ARRAY ARRAY['source_code', 'source_item_id', 'post_record_id'] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.crawler_posting_record', column_name, 'SELECT'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks SELECT on %', column_name;
        END IF;
    END LOOP;

    IF has_column_privilege(
        'crawler_writer', 'public.crawler_posting_record', 'review_status', 'INSERT'
    ) OR has_column_privilege(
        'crawler_writer', 'public.crawler_posting_record', 'review_status', 'UPDATE'
    ) OR has_column_privilege(
        'crawler_writer', 'public.crawler_posting_record', 'review_status', 'SELECT'
    ) THEN
        RAISE EXCEPTION 'crawler_writer can access review_status';
    END IF;
    IF has_table_privilege(
        'crawler_writer', 'public.crawler_posting_record', 'SELECT'
    ) OR has_table_privilege(
        'crawler_writer', 'public.crawler_posting_record', 'INSERT'
    ) OR has_table_privilege(
        'crawler_writer', 'public.crawler_posting_record', 'UPDATE'
    ) OR has_table_privilege(
        'crawler_writer', 'public.crawler_posting_record', 'DELETE'
    ) OR has_table_privilege(
        'crawler_writer', 'public.crawler_posting_record', 'TRUNCATE'
    ) THEN
        RAISE EXCEPTION 'crawler_writer has table-wide privileges';
    END IF;
    IF NOT has_sequence_privilege(
        'crawler_writer', 'public.crawler_posting_record_post_record_id_seq', 'USAGE'
    ) THEN
        RAISE EXCEPTION 'crawler_writer lacks identity sequence USAGE';
    END IF;
    FOREACH table_name IN ARRAY ARRAY['content', 'portal_user', 'favorite'] LOOP
        IF to_regclass('public.' || table_name) IS NOT NULL
           AND has_table_privilege('crawler_writer', 'public.' || table_name, 'SELECT') THEN
            RAISE EXCEPTION 'crawler_writer can read public.%', table_name;
        END IF;
    END LOOP;
END;
$$;

SET LOCAL ROLE crawler_writer;

INSERT INTO public.crawler_posting_record (
    run_id, source_code, source_item_id, title, category, summary, body,
    source_url, facts, source_published_at, source_updated_at, collected_at, processed_at
) VALUES (
    'permission-test', 'CRAWLER_PERMISSION_TEST', 'role-check', 'Permission test',
    'TEST', 'Permission test summary', 'Permission test body',
    'https://example.invalid/permission-test', '{"test": true}'::jsonb,
    NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
)
ON CONFLICT (source_code, source_item_id) DO NOTHING
RETURNING post_record_id;

INSERT INTO public.crawler_posting_record (
    run_id, source_code, source_item_id, title, category, summary, body,
    source_url, facts, source_published_at, source_updated_at, collected_at, processed_at
) VALUES (
    'permission-test-update', 'CRAWLER_PERMISSION_TEST', 'role-check', 'Updated permission test',
    'TEST', 'Updated permission test summary', 'Updated permission test body',
    'https://example.invalid/permission-test', '{"test": true}'::jsonb,
    NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
)
ON CONFLICT (source_code, source_item_id) DO NOTHING
RETURNING post_record_id;

UPDATE public.crawler_posting_record
SET run_id = 'permission-test-update',
    title = 'Updated permission test',
    category = 'TEST',
    summary = 'Updated permission test summary',
    body = 'Updated permission test body',
    source_url = 'https://example.invalid/permission-test',
    facts = '{"test": true}'::jsonb,
    source_published_at = NULL,
    source_updated_at = NULL,
    collected_at = CURRENT_TIMESTAMP,
    processed_at = CURRENT_TIMESTAMP
WHERE source_code = 'CRAWLER_PERMISSION_TEST' AND source_item_id = 'role-check'
RETURNING post_record_id;

DO $$
DECLARE
    table_name TEXT;
BEGIN
    BEGIN
        UPDATE public.crawler_posting_record
        SET review_status = 'APPROVED'
        WHERE source_code = 'CRAWLER_PERMISSION_TEST' AND source_item_id = 'role-check';
        RAISE EXCEPTION 'crawler_writer unexpectedly updated review_status';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;

    BEGIN
        PERFORM review_status
        FROM public.crawler_posting_record
        WHERE source_code = 'CRAWLER_PERMISSION_TEST' AND source_item_id = 'role-check';
        RAISE EXCEPTION 'crawler_writer unexpectedly selected review_status';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;

    FOREACH table_name IN ARRAY ARRAY['content', 'portal_user', 'favorite'] LOOP
        IF to_regclass('public.' || table_name) IS NOT NULL THEN
            BEGIN
                EXECUTE format('SELECT * FROM public.%I LIMIT 1', table_name);
                RAISE EXCEPTION 'crawler_writer unexpectedly read public.%', table_name;
            EXCEPTION WHEN insufficient_privilege THEN
                NULL;
            END;
        END IF;
    END LOOP;

    BEGIN
        EXECUTE 'CREATE TABLE public.crawler_writer_must_not_ddl (id integer)';
        RAISE EXCEPTION 'crawler_writer unexpectedly created a table';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;
END;
$$;

RESET ROLE;

DO $$
BEGIN
    IF (
        SELECT review_status
        FROM public.crawler_posting_record
        WHERE source_code = 'CRAWLER_PERMISSION_TEST' AND source_item_id = 'role-check'
    ) <> 'PENDING' THEN
        RAISE EXCEPTION 'crawler upsert changed the review status';
    END IF;
END;
$$;

ROLLBACK;
