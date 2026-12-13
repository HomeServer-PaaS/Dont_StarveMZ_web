# Crawler posting-record database setup

`crawler_posting_record` is a private review queue for crawler candidates. It is separate from `content`; inserting a row does not publish it. Its schema is Flyway migration `V3__create_crawler_posting_record.sql`, packaged in the Web API JAR. Flyway V2 is already used by `flyway_deploy_probe`; migration versions are not reused. The Crawler Job never runs DDL.

## Prepare the Web API migration

The API runs Flyway migrations at startup and requires `FLYWAY_USER` and `FLYWAY_PASSWORD`. GitOps PR #50 adds references in `api.yaml` to the existing out-of-Git `dont-starve-mz-app-secrets` Secret using keys with those names. These keys contain a Flyway migration account distinct from the portal runtime account and `crawler_writer`. The Flyway account must have the DDL privileges required by the versioned migrations.

Before deploying an API image containing V3 to an existing production database:

1. Compare the real schema and data with Flyway V1 and take the approved backup.
2. If the existing database has no Flyway history, explicitly baseline it at version 1 using the approved operator procedure. Production `baseline-on-migrate` remains false; do not enable automatic baselining to bypass the comparison.
3. Create the external Flyway Secret and confirm the API workload can read both keys. Never commit a Secret manifest or credential value.
4. Deploy the API image containing V3. Flyway applies V3 at API startup; verify version 3 in `flyway_schema_history` and confirm the table, identity sequence, unique constraint, and `PENDING` default. Do not manually execute the V3 file with `psql`.

If the baseline, Flyway account, or Secret is not ready, do not deploy that API image. The local destructive bootstrap SQL remains for first-time local database creation only and is not an operations migration.

## Create the crawler role

After V3 has created the table, apply `db/operations/crawler-posting-record-role.sql` once as a database administrator with `CREATEROLE` and ownership/grant authority on the table. It creates a new `crawler_writer` login with no password embedded in the repository. Do not grant this role membership in an application or administrator role.

Set a newly generated, unique password interactively with `psql`'s `\password crawler_writer` command. Do not reuse the Flyway or portal runtime credential.

Run `db/operations/verify-crawler-posting-record-role.sql` as a database administrator after the role and password are ready. The script uses a transaction and rolls back its synthetic row. It checks role attributes and grants, performs the crawler's insert/conflict/update sequence, and expects attempts to read or modify review state, read public content or account tables, or create objects to fail.

A separate login check can be made with `psql` using `--host=postgres.dont-starve-mz.svc.cluster.local --port=5432 --username=crawler_writer --dbname=guljima_mz_portal --password`; `psql` prompts for the password instead of accepting it as an argument.

## Provide the Crawler runtime Secret outside Git

Before creating a Job from the suspended CronJob, create the Kubernetes Secret through the approved secret-management procedure:

- Namespace: `dont-starve-mz`
- Secret: `dont-starve-mz-crawler-db`
- Key: `POSTGRES_DATABASE_URL`
- URL shape: `postgresql://crawler_writer:<URL-encoded-password>@postgres.dont-starve-mz.svc.cluster.local:5432/guljima_mz_portal`

The Secret is deliberately absent from this repository. Do not use `kubectl --from-literal` with a password, commit a Secret manifest, or put the Crawler credentials in `dont-starve-mz-app-secrets`. Keep the `POSTGRES_DATABASE_URL` only in `dont-starve-mz-crawler-db`. The URL must contain no query parameters or fragment. Store a newly generated password in the approved secret manager and use that same value for the database role and Secret.

## Rollout order

1. Verify the V1 baseline, Flyway account, and Flyway Secret before deploying the Web API image containing V3.
2. Verify Flyway has created the table, then apply and verify the `crawler_writer` role.
3. Create the Crawler runtime Secret and sync the GitOps CronJob with `suspend: true`.
4. Create one Job from the suspended CronJob template. Inspect its exit status, sanitized JSON summary, and the expected review-queue row. Only after success should GitOps change `suspend` to `false`.

Never enable the schedule when the baseline, migration, role grants, runtime Secret, or one-off run is unverified.

## Privilege boundary

`crawler_writer` has only `CONNECT` to this database, `USAGE` on `public`, column-level `INSERT` and `UPDATE` for crawler-owned fields, column-level `SELECT` for the upsert key and returned ID, and `USAGE` on the identity sequence. It cannot write or read `review_status`, read `content`, `portal_user` or `favorite`, perform DDL, or receive table-wide write privileges. Review and publication remain a separate human-controlled workflow.

To rotate the Crawler password, set a new value with `\password crawler_writer`, update the external Crawler Secret using the approved secret-management procedure, and verify a newly created one-off Job before resuming scheduled work. Flyway credential rotation is separate and must preserve the API startup requirement for both Flyway keys.

## Test-only: publish straight into `content`

While there is no approval step, the Crawler can publish into `content` in the same transaction as the staging row. This is test-only and off by default (`CRAWLER_PUBLISH_CONTENT` unset).

1. Flyway V4 adds `uk_content_source_item` on `(source_code, source_item_id)`. It fails if existing `content` rows already repeat a pair, so check for duplicates first.
2. Apply `db/operations/crawler-content-publish-grant.sql` as a database administrator after the role exists. It grants column-scoped `INSERT`, `UPDATE`, and `SELECT` on `content` and sequence usage. `is_published` and `approved_at` are insert-only, so an operator's unpublish is not undone by a later crawl.
3. Set `CRAWLER_PUBLISH_CONTENT=true` on the Crawler Job.
4. To end the test, unset the variable and run `db/operations/crawler-content-publish-revoke.sql`.

`verify-crawler-posting-record-role.sql` expects `crawler_writer` to be unable to read `content`, so it fails while the grant is applied. Run it after the revoke.
