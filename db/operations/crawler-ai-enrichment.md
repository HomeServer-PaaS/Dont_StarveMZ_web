# Crawler AI enrichment database contract

Flyway V5 adds public `content.details` and private page, item, and revision state.
The item-state migration seeds only existing `BANKSALAD` content rows as `NEEDS_ENRICHMENT`.
Each item state keeps the source title, canonical URL, update markers, processing hashes, and a snapshot of the portal's generated fields.
The Crawler can create revisions from that snapshot without selecting `content.body` or `content.details`.

The existing `crawler_posting_record` review queue is unchanged.
The AI path must not put source text or evidence into its `body`, `facts`, or `raw_payload` columns.

## Permission scripts

`crawler-posting-record-role.sql` remains the baseline grant for the private review queue.
`crawler-ai-state-grant.sql` adds column-scoped read/write access to page and item state, plus insert-only access to revision history.
It does not grant `DELETE`, `TRUNCATE`, DDL, or table-wide write privileges.

`crawler-content-publish-grant.sql` is still test-only.
It now includes `content.details` for insert/update while leaving `is_published` and `approved_at` insert-only.
`crawler-content-publish-revoke.sql` removes the optional public-content grants.

Use `verify-crawler-ai-content-role.sql` only against an isolated test database after applying the migrations and grants.
The verifier runs in a transaction and rolls back its synthetic rows.
Run the existing review-queue permission verifier after revoking optional content-publish grants, as its checks expect the Crawler role not to read `content`.

Never put database credentials in these files or in the repository.
No production grant or migration is applied by this change.

## Live activation prerequisites

The new `--ai-enrich` path is separate from the existing `--source private-sites` schedule.
It requires `CRAWLER_AI_EXTRACTION_ENABLED=true` before making source or AI requests.
It requires `CRAWLER_AI_PUBLISH_ENABLED=true` before writing public `content`.
Both settings default to false and are not added to the current CronJob.
`CRAWLER_PUBLISH_CONTENT` remains a legacy setting and does not enable the new AI path.

Do not enable live source requests or send article text to the AI provider until the source's collection, fact reuse, and publication terms and the provider's data handling and retention terms have been confirmed.
The existing scheduled `private-sites` path is not changed or disabled by this feature.
