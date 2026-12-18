-- TEST ONLY: lets crawler_writer publish crawled posts straight into content.
-- Revoke with crawler-content-publish-revoke.sql when an approval step exists.
-- Requires Flyway V4 (uk_content_source_item) and the crawler_writer role.
BEGIN;

REVOKE ALL PRIVILEGES ON TABLE public.content FROM PUBLIC, crawler_writer;
REVOKE ALL PRIVILEGES ON SEQUENCE public.content_content_id_seq FROM PUBLIC, crawler_writer;

GRANT INSERT (
    source_code,
    source_item_id,
    title,
    category,
    summary,
    body,
    details,
    source_url,
    is_published,
    approved_at,
    updated_at
) ON TABLE public.content TO crawler_writer;

-- is_published and approved_at are not updatable, so an operator's unpublish survives later crawls.
GRANT UPDATE (
    title,
    category,
    summary,
    body,
    details,
    source_url,
    updated_at
) ON TABLE public.content TO crawler_writer;

GRANT SELECT (content_id, source_code, source_item_id)
    ON TABLE public.content TO crawler_writer;
GRANT USAGE ON SEQUENCE public.content_content_id_seq TO crawler_writer;

COMMIT;
