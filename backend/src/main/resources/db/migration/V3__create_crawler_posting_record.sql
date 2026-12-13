CREATE TABLE crawler_posting_record (
    post_record_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    run_id              VARCHAR(100) NOT NULL,
    source_code         VARCHAR(100) NOT NULL,
    source_item_id      VARCHAR(255) NOT NULL,
    title               VARCHAR(300) NOT NULL,
    category            VARCHAR(100) NOT NULL,
    summary             TEXT NOT NULL,
    body                TEXT NOT NULL,
    source_url          TEXT NOT NULL,
    facts               JSONB NOT NULL,
    raw_payload         JSONB NULL,
    source_published_at TIMESTAMPTZ NULL,
    source_updated_at   TIMESTAMPTZ NULL,
    collected_at        TIMESTAMPTZ NOT NULL,
    processed_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    review_status       VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    CONSTRAINT uk_crawler_posting_record_source_item
        UNIQUE (source_code, source_item_id)
);

COMMENT ON TABLE crawler_posting_record IS
    'Crawler review queue; rows are not public content and require separate approval.';
