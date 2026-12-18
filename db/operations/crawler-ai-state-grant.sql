BEGIN;

REVOKE ALL PRIVILEGES ON TABLE public.crawler_source_page_state
    FROM PUBLIC, crawler_writer;
REVOKE ALL PRIVILEGES ON TABLE public.crawler_source_item_state
    FROM PUBLIC, crawler_writer;
REVOKE ALL PRIVILEGES ON TABLE public.crawler_content_revision
    FROM PUBLIC, crawler_writer;
REVOKE ALL PRIVILEGES ON SEQUENCE public.crawler_content_revision_revision_id_seq
    FROM PUBLIC, crawler_writer;

GRANT SELECT (
    source_code,
    page_url,
    normalized_page_hash,
    last_checked_at,
    selection_status,
    pending_item_ids,
    updated_at
) ON TABLE public.crawler_source_page_state TO crawler_writer;

GRANT INSERT (
    source_code,
    page_url,
    normalized_page_hash,
    last_checked_at,
    selection_status,
    pending_item_ids,
    updated_at
) ON TABLE public.crawler_source_page_state TO crawler_writer;

GRANT UPDATE (
    normalized_page_hash,
    last_checked_at,
    selection_status,
    pending_item_ids,
    updated_at
) ON TABLE public.crawler_source_page_state TO crawler_writer;

GRANT SELECT (
    source_code,
    source_item_id,
    source_title,
    canonical_url,
    content_id,
    source_updated_at,
    etag,
    last_modified,
    normalized_content_hash,
    evaluated_content_hash,
    last_ai_status,
    retry_count,
    last_seen_at,
    last_checked_at,
    content_snapshot,
    last_error_code,
    updated_at
) ON TABLE public.crawler_source_item_state TO crawler_writer;

GRANT INSERT (
    source_code,
    source_item_id,
    source_title,
    canonical_url,
    content_id,
    source_updated_at,
    etag,
    last_modified,
    normalized_content_hash,
    evaluated_content_hash,
    last_ai_status,
    retry_count,
    last_seen_at,
    last_checked_at,
    content_snapshot,
    last_error_code,
    updated_at
) ON TABLE public.crawler_source_item_state TO crawler_writer;

GRANT UPDATE (
    source_title,
    canonical_url,
    content_id,
    source_updated_at,
    etag,
    last_modified,
    normalized_content_hash,
    evaluated_content_hash,
    last_ai_status,
    retry_count,
    last_seen_at,
    last_checked_at,
    content_snapshot,
    last_error_code,
    updated_at
) ON TABLE public.crawler_source_item_state TO crawler_writer;

GRANT INSERT (
    source_code,
    source_item_id,
    content_id,
    source_content_hash,
    previous_public_hash,
    new_public_hash,
    previous_content_snapshot,
    new_content_snapshot,
    created_at
) ON TABLE public.crawler_content_revision TO crawler_writer;
GRANT USAGE ON SEQUENCE public.crawler_content_revision_revision_id_seq TO crawler_writer;

COMMIT;
