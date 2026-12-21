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
    IF NOT has_database_privilege('crawler_writer', current_database(), 'CONNECT')
       OR has_database_privilege('crawler_writer', current_database(), 'CREATE')
       OR has_schema_privilege('crawler_writer', 'public', 'CREATE') THEN
        RAISE EXCEPTION 'crawler_writer database/schema privileges are invalid';
    END IF;

    FOREACH column_name IN ARRAY ARRAY[
        'content_id', 'source_code', 'source_item_id'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.content', column_name, 'SELECT'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks SELECT on content.%', column_name;
        END IF;
    END LOOP;

    FOREACH column_name IN ARRAY ARRAY[
        'source_code', 'source_item_id', 'title', 'category', 'summary', 'body',
        'details', 'source_url', 'is_published', 'approved_at', 'updated_at'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.content', column_name, 'INSERT'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks INSERT on content.%', column_name;
        END IF;
    END LOOP;

    FOREACH column_name IN ARRAY ARRAY[
        'title', 'category', 'summary', 'body', 'details', 'source_url', 'updated_at'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.content', column_name, 'UPDATE'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks UPDATE on content.%', column_name;
        END IF;
    END LOOP;

    IF has_column_privilege(
        'crawler_writer', 'public.content', 'is_published', 'UPDATE'
    ) OR has_column_privilege(
        'crawler_writer', 'public.content', 'approved_at', 'UPDATE'
    ) OR has_column_privilege(
        'crawler_writer', 'public.content', 'body', 'SELECT'
    ) OR has_column_privilege(
        'crawler_writer', 'public.content', 'details', 'SELECT'
    ) THEN
        RAISE EXCEPTION 'crawler_writer can modify publication state or read content snapshots';
    END IF;

    FOREACH column_name IN ARRAY ARRAY[
        'source_code', 'page_url', 'normalized_page_hash', 'last_checked_at',
        'selection_status', 'pending_item_ids', 'updated_at'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.crawler_source_page_state', column_name, 'SELECT'
        ) OR NOT has_column_privilege(
            'crawler_writer', 'public.crawler_source_page_state', column_name, 'INSERT'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks page-state access on %', column_name;
        END IF;
    END LOOP;

    FOREACH column_name IN ARRAY ARRAY[
        'normalized_page_hash', 'last_checked_at', 'selection_status',
        'pending_item_ids', 'updated_at'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.crawler_source_page_state', column_name, 'UPDATE'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks page-state UPDATE on %', column_name;
        END IF;
    END LOOP;

    FOREACH column_name IN ARRAY ARRAY[
        'source_code', 'source_item_id', 'source_title', 'canonical_url', 'content_id',
        'source_updated_at', 'etag', 'last_modified', 'normalized_content_hash',
        'evaluated_content_hash', 'last_ai_status', 'retry_count', 'last_seen_at',
        'last_checked_at', 'content_snapshot', 'last_error_code', 'updated_at'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.crawler_source_item_state', column_name, 'SELECT'
        ) OR NOT has_column_privilege(
            'crawler_writer', 'public.crawler_source_item_state', column_name, 'INSERT'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks item-state access on %', column_name;
        END IF;
    END LOOP;

    FOREACH column_name IN ARRAY ARRAY[
        'source_title', 'canonical_url', 'content_id', 'source_updated_at', 'etag', 'last_modified',
        'normalized_content_hash', 'evaluated_content_hash', 'last_ai_status',
        'retry_count', 'last_seen_at', 'last_checked_at', 'content_snapshot',
        'last_error_code', 'updated_at'
    ] LOOP
        IF NOT has_column_privilege(
            'crawler_writer', 'public.crawler_source_item_state', column_name, 'UPDATE'
        ) THEN
            RAISE EXCEPTION 'crawler_writer lacks item-state UPDATE on %', column_name;
        END IF;
    END LOOP;

    FOREACH table_name IN ARRAY ARRAY[
        'content', 'crawler_source_page_state', 'crawler_source_item_state',
        'crawler_content_revision'
    ] LOOP
        IF has_table_privilege('crawler_writer', 'public.' || table_name, 'SELECT')
           OR has_table_privilege('crawler_writer', 'public.' || table_name, 'INSERT')
           OR has_table_privilege('crawler_writer', 'public.' || table_name, 'UPDATE')
           OR has_table_privilege('crawler_writer', 'public.' || table_name, 'DELETE')
           OR has_table_privilege('crawler_writer', 'public.' || table_name, 'TRUNCATE') THEN
            RAISE EXCEPTION 'crawler_writer has table-wide privileges on public.%', table_name;
        END IF;
    END LOOP;

    IF NOT has_column_privilege(
        'crawler_writer', 'public.crawler_content_revision',
        'source_content_hash', 'INSERT'
    ) OR NOT has_sequence_privilege(
        'crawler_writer', 'public.crawler_content_revision_revision_id_seq', 'USAGE'
    ) THEN
        RAISE EXCEPTION 'crawler_writer lacks revision insert/sequence access';
    END IF;
    IF has_column_privilege(
        'crawler_writer', 'public.crawler_content_revision', 'revision_id', 'SELECT'
    ) OR has_column_privilege(
        'crawler_writer', 'public.crawler_content_revision', 'new_content_snapshot', 'UPDATE'
    ) THEN
        RAISE EXCEPTION 'crawler_writer can read or update revision history';
    END IF;
END;
$$;

SET LOCAL ROLE crawler_writer;

INSERT INTO public.content (
    source_code, source_item_id, title, category, summary, body, details,
    source_url, is_published, approved_at, updated_at
) VALUES (
    'CRAWLER_AI_PERMISSION_TEST', 'row-1', 'Permission test', 'TEST',
    'Permission test summary', 'Generated portal body', '{"schemaVersion":1}'::jsonb,
    'https://example.invalid/permission-test', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
)
RETURNING content_id;

UPDATE public.content
SET title = 'Updated permission test',
    body = 'Updated generated portal body',
    details = '{"schemaVersion":1,"conditions":["fixture"]}'::jsonb,
    updated_at = CURRENT_TIMESTAMP
WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1'
RETURNING content_id;

INSERT INTO public.crawler_source_page_state (
    source_code, page_url, normalized_page_hash, last_checked_at,
    selection_status, pending_item_ids, updated_at
) VALUES (
    'BANKSALAD', 'https://example.invalid/list', repeat('a', 64), CURRENT_TIMESTAMP,
    'PENDING', '[]'::jsonb, CURRENT_TIMESTAMP
)
RETURNING page_url;

UPDATE public.crawler_source_page_state
SET selection_status = 'SELECTED', updated_at = CURRENT_TIMESTAMP
WHERE source_code = 'BANKSALAD' AND page_url = 'https://example.invalid/list'
RETURNING page_url;

INSERT INTO public.crawler_source_item_state (
    source_code, source_item_id, source_title, canonical_url, content_id, normalized_content_hash,
    evaluated_content_hash, last_ai_status, retry_count, last_seen_at, last_checked_at,
    content_snapshot, updated_at
) VALUES (
    'CRAWLER_AI_PERMISSION_TEST', 'row-1', 'Permission test source title',
    'https://example.invalid/permission-test',
    (SELECT content_id FROM public.content
     WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1'),
    repeat('b', 64), repeat('b', 64), 'SUCCEEDED', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
    '{"title":"Updated permission test","body":"Updated generated portal body"}'::jsonb,
    CURRENT_TIMESTAMP
)
RETURNING source_item_id;

UPDATE public.crawler_source_item_state
SET last_ai_status = 'UPDATED', retry_count = 0, updated_at = CURRENT_TIMESTAMP
WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1'
RETURNING source_item_id;

INSERT INTO public.crawler_content_revision (
    source_code, source_item_id, content_id, source_content_hash, new_public_hash,
    previous_content_snapshot, new_content_snapshot
) VALUES (
    'CRAWLER_AI_PERMISSION_TEST', 'row-1',
    (SELECT content_id FROM public.content
     WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1'),
    repeat('b', 64), repeat('c', 64),
    '{"title":"Permission test"}'::jsonb,
    '{"title":"Updated permission test"}'::jsonb
);

DO $$
BEGIN
    BEGIN
        UPDATE public.content
        SET is_published = FALSE
        WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1';
        RAISE EXCEPTION 'crawler_writer unexpectedly updated is_published';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;

    BEGIN
        UPDATE public.content
        SET approved_at = NULL
        WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1';
        RAISE EXCEPTION 'crawler_writer unexpectedly updated approved_at';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;

    BEGIN
        PERFORM body FROM public.content
        WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1';
        RAISE EXCEPTION 'crawler_writer unexpectedly selected content.body';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;

    BEGIN
        PERFORM details FROM public.content
        WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1';
        RAISE EXCEPTION 'crawler_writer unexpectedly selected content.details';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;

    BEGIN
        DELETE FROM public.content
        WHERE source_code = 'CRAWLER_AI_PERMISSION_TEST' AND source_item_id = 'row-1';
        RAISE EXCEPTION 'crawler_writer unexpectedly deleted content';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;

    BEGIN
        EXECUTE 'CREATE TABLE public.crawler_writer_must_not_ddl (id integer)';
        RAISE EXCEPTION 'crawler_writer unexpectedly created a table';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL;
    END;
END;
$$;

ROLLBACK;
