ALTER TABLE public.content
    ADD COLUMN details JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD CONSTRAINT ck_content_details_object
        CHECK (jsonb_typeof(details) = 'object');

CREATE TABLE public.crawler_source_page_state (
    source_code            VARCHAR(100) NOT NULL,
    page_url               TEXT NOT NULL,
    normalized_page_hash   CHAR(64) NULL,
    last_checked_at        TIMESTAMPTZ NULL,
    selection_status       VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    pending_item_ids       JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_crawler_source_page_state PRIMARY KEY (source_code, page_url),
    CONSTRAINT ck_crawler_source_page_pending_ids
        CHECK (jsonb_typeof(pending_item_ids) = 'array')
);

CREATE TABLE public.crawler_source_item_state (
    source_code               VARCHAR(100) NOT NULL,
    source_item_id            VARCHAR(255) NOT NULL,
    source_title              TEXT NULL,
    canonical_url             TEXT NULL,
    content_id                BIGINT NULL REFERENCES public.content (content_id) ON DELETE SET NULL,
    source_updated_at         TIMESTAMPTZ NULL,
    etag                      TEXT NULL,
    last_modified             TEXT NULL,
    normalized_content_hash   CHAR(64) NULL,
    evaluated_content_hash    CHAR(64) NULL,
    last_ai_status            VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    retry_count               INTEGER NOT NULL DEFAULT 0,
    last_seen_at              TIMESTAMPTZ NULL,
    last_checked_at           TIMESTAMPTZ NULL,
    content_snapshot          JSONB NOT NULL DEFAULT '{}'::jsonb,
    last_error_code           VARCHAR(100) NULL,
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_crawler_source_item_state PRIMARY KEY (source_code, source_item_id),
    CONSTRAINT ck_crawler_source_item_retry_count CHECK (retry_count >= 0),
    CONSTRAINT ck_crawler_source_item_snapshot_object
        CHECK (jsonb_typeof(content_snapshot) = 'object')
);

CREATE INDEX ix_crawler_source_item_content_id
    ON public.crawler_source_item_state (content_id);

CREATE TABLE public.crawler_content_revision (
    revision_id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_code               VARCHAR(100) NOT NULL,
    source_item_id            VARCHAR(255) NOT NULL,
    content_id                BIGINT NOT NULL,
    source_content_hash       CHAR(64) NOT NULL,
    previous_public_hash      CHAR(64) NULL,
    new_public_hash           CHAR(64) NOT NULL,
    previous_content_snapshot JSONB NOT NULL,
    new_content_snapshot      JSONB NOT NULL,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_crawler_content_revision_previous_snapshot
        CHECK (jsonb_typeof(previous_content_snapshot) = 'object'),
    CONSTRAINT ck_crawler_content_revision_new_snapshot
        CHECK (jsonb_typeof(new_content_snapshot) = 'object')
);

CREATE INDEX ix_crawler_content_revision_source_item
    ON public.crawler_content_revision (source_code, source_item_id, created_at DESC);

INSERT INTO public.crawler_source_item_state (
    source_code,
    source_item_id,
    source_title,
    canonical_url,
    content_id,
    last_ai_status,
    last_seen_at,
    last_checked_at,
    content_snapshot
)
SELECT
    source_code,
    source_item_id,
    NULL,
    source_url,
    content_id,
    'NEEDS_ENRICHMENT',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    jsonb_build_object(
        'title', title,
        'category', category,
        'summary', summary,
        'body', body,
        'details', details,
        'source_url', source_url
    )
FROM public.content
WHERE source_code = 'BANKSALAD'
ON CONFLICT (source_code, source_item_id) DO NOTHING;
