BEGIN;

CREATE ROLE crawler_writer LOGIN;
GRANT CONNECT ON DATABASE guljima_mz_portal TO crawler_writer;
GRANT USAGE ON SCHEMA public TO crawler_writer;

REVOKE ALL PRIVILEGES ON TABLE public.crawler_posting_record FROM PUBLIC, crawler_writer;
REVOKE ALL PRIVILEGES ON SEQUENCE public.crawler_posting_record_post_record_id_seq
    FROM PUBLIC, crawler_writer;

GRANT INSERT (
    run_id,
    source_code,
    source_item_id,
    title,
    category,
    summary,
    body,
    source_url,
    facts,
    source_published_at,
    source_updated_at,
    collected_at,
    processed_at
) ON TABLE public.crawler_posting_record TO crawler_writer;

GRANT UPDATE (
    run_id,
    title,
    category,
    summary,
    body,
    source_url,
    facts,
    source_published_at,
    source_updated_at,
    collected_at,
    processed_at
) ON TABLE public.crawler_posting_record TO crawler_writer;

GRANT SELECT (source_code, source_item_id, post_record_id)
    ON TABLE public.crawler_posting_record TO crawler_writer;
GRANT USAGE ON SEQUENCE public.crawler_posting_record_post_record_id_seq TO crawler_writer;

COMMIT;
