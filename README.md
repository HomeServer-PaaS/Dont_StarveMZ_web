# 굶지마MZ 포털

청년 금융·생활 혜택 정보를 살펴보고, 관심 있는 항목을 저장하는 로컬 MVP입니다. 현재 화면과 기능 확인을 위한 샘플 콘텐츠와 로컬 데모 로그인을 제공합니다.

## 주요 기능

- 공개 콘텐츠 목록과 상세 보기
- 이메일 회원가입·로그인 및 로그아웃
- 콘텐츠 찜하기·해제와 마이페이지 찜 목록
- JWT HttpOnly 쿠키 인증과 상태 변경 요청의 CSRF 토큰 처리
- PostgreSQL 볼륨을 통한 사용자·찜 데이터 보존

## 구성

```text
브라우저 ──> Next.js ── /api (rewrites) ──> Spring Boot REST API ──> PostgreSQL 17
```

- **화면:** Next.js 16, React 19, TypeScript (`frontend-next/`)
- **API:** Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA (Hibernate)
- **데이터베이스:** PostgreSQL 17
- **실행:** Docker Compose

브라우저는 항상 같은 출처의 `/api` 경로만 호출하고, Next.js 서버가 `next.config.ts`의 `rewrites()`로 이 요청을 API(`API_URL`)에 전달합니다.
같은 출처라서 로그인 쿠키와 CSRF 쿠키가 CORS 없이 동작합니다.

`API_URL`은 이미지를 빌드할 때(`next build`) 값이 고정됩니다.
`compose.yaml`은 빌드 인자로 `http://api:8080`을 넘기며, 실행 중인 컨테이너에 환경 변수로 `API_URL`을 줘도 바뀌지 않습니다.

## 실행 준비

- Docker Engine과 Docker Compose v2.20.3 이상
- 별도 DB 프로젝트는 필요 없습니다. `compose.yaml`의 `postgres` 서비스가 DB를 띄우고, 처음 만들 때 `db/guljima-mz-portal-local.sql`(스키마와 샘플 5건)과 `db/dummy-contents.sql`(더미 콘텐츠 15건)을 이 순서로 실행합니다.

저장소 루트에서 환경 파일을 만들고 값을 설정합니다.

```bash
cp .env.example .env
```

`.env`의 비밀번호와 JWT 서명 키를 로컬 전용 값으로 바꾸세요. `JWT_SECRET`은 32바이트 이상이어야 하며, 임의 키는 다음처럼 만들 수 있습니다.

```bash
openssl rand -hex 32
```

| 변수 | 용도 | 기본값 |
| --- | --- | --- |
| `POSTGRES_DB` | 애플리케이션 DB 이름 | `guljima_mz_portal` |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | DB 계정(API의 접속 계정) | `portal_app` / 필수 설정 |
| `POSTGRES_PORT` | 호스트에 공개할 PostgreSQL 포트 | `5432` |
| `JWT_SECRET` | 로그인 JWT 서명 키, 32바이트 이상 | 필수 설정 |
| `DEMO_AUTH_ENABLED` | 로컬 데모 로그인 활성화 | `true` |
| `APP_COOKIE_SECURE` | JWT 쿠키의 Secure 옵션 | `false` |
| `APP_PORT` | 호스트에 공개할 웹 화면 포트 (컨테이너 안에서는 3000) | `8080` |

`.env`에는 비밀값을 넣고 Git에는 커밋하지 마세요. `.env.example`은 변수 이름과 형식만 제공합니다.

## DB 스키마 변경

PostgreSQL용 버전별 SQL은 `backend/src/main/resources/db/migration/`에 둡니다. API 이미지의 JAR에 포함되며, 컨테이너가 시작할 때 Flyway가 미적용 변경을 실행한 후 JPA가 스키마를 검증합니다. V1은 빈 DB에 앱 테이블만 만들고 샘플 데이터는 넣지 않습니다. 과거 `db/migrations/`의 MySQL 파일은 Flyway 대상이 아닙니다.

로컬 Compose는 기존 초기화 SQL로 스키마와 샘플 데이터를 만든 뒤 API를 시작합니다. 이 경우에만 `FLYWAY_BASELINE_ON_MIGRATE=true`로 기존 스키마를 버전 1로 등록합니다. 로컬 Compose에서는 DB 생성 계정을 Flyway에도 사용하며, 이후 새 버전 SQL이 추가되면 기존 볼륨에도 적용됩니다. 로컬 DB가 이미 있다면 스키마가 V1과 같은지 확인한 후 실행하세요.

기존 운영 DB는 자동으로 기준 버전을 설정하지 않습니다. **첫 배포 전** 실제 테이블·데이터를 V1과 대조하고 백업을 확인한 다음, 운영자가 Flyway의 `baseline` 명령으로 버전 1을 명시적으로 등록해야 합니다. 구조가 다르면 먼저 차이를 분석해 이행 방법을 정하세요. 배포 설정에서 마이그레이션 권한이 있는 DB 계정의 `FLYWAY_USER`·`FLYWAY_PASSWORD`를 Kubernetes Secret의 키에서 API 컨테이너 환경변수로 주입해야 합니다. 앱의 `POSTGRES_USER`·`POSTGRES_PASSWORD`는 기존 데이터 조회·쓰기 계정으로 유지합니다. 비밀번호 값을 저장소·이미지·명령 기록에 넣지 마세요. Secret 주입이 준비되기 전에는 새 API 이미지를 배포하지 마세요.

V2는 기존 앱 테이블을 건드리지 않고 배포 확인용 빈 `flyway_deploy_probe` 테이블을 만듭니다. 배포 후 `flyway_schema_history`에서 버전 2의 성공 여부와 `to_regclass('public.flyway_deploy_probe')` 결과를 조회해 적용을 확인하세요. 검증용 테이블은 자동 삭제하지 않으며, 제거할 때는 별도 마이그레이션을 작성해야 합니다.

V6는 혜택 후기를 담는 `review` 테이블을 만듭니다. 운영처럼 Flyway 계정과 앱 계정이 다르면, 앱 계정(`POSTGRES_USER`)에 `review`의 `SELECT`·`INSERT`·`UPDATE`·`DELETE` 권한이 있는지 배포할 때 확인하세요. 권한이 없으면 후기 API만 실패하고 혜택 조회와 로그인은 계속 동작합니다.

V7은 `portal_user`에 관심 분야를 담는 `interest` 컬럼을 추가합니다. 선택 정보라 기존 회원은 비어 있는 상태로 둡니다.

기존 API와 새 API가 함께 실행되는 동안에는 이전 코드와 호환되는 스키마 변경부터 적용하세요. 컬럼 삭제와 이름 변경은 이전 API가 내려간 뒤 별도 배포로 진행합니다.

## 실행

```bash
docker compose up --build -d
docker compose ps
```

컨테이너가 준비되면 브라우저에서 `http://localhost:8080`을 엽니다. 웹 화면은 기본적으로 `127.0.0.1:8080`에만 공개됩니다. API 상태는 다음 주소에서 확인할 수 있습니다.

```bash
curl http://localhost:8080/api/health
```

## 화면과 API

| 기능 | 화면 경로 | API |
| --- | --- | --- |
| 콘텐츠 목록 | `/` | `GET /api/public/contents` |
| 콘텐츠 상세 | `/contents/[id]` | `GET /api/public/contents/{id}` |
| 로그인 상태 확인 | 공통 | `GET /api/auth/me` |
| 이메일 회원가입, 로그인 | `/signup`, `/login` | `POST /api/auth/signup`, `POST /api/auth/login` |
| 로그아웃 | `/mypage` | `POST /api/auth/logout` |
| 로컬 데모 로그인 | 화면 없음 (API만) | `POST /api/auth/demo-login` |
| 찜 목록 | `/favorites` | `GET /api/me/favorites` |
| 찜 추가·해제 | 상세 화면 | `POST`·`DELETE /api/me/favorites/{contentId}` |
| 내 정보 조회·수정, 회원 탈퇴 | `/mypage` | `GET`·`PUT`·`DELETE /api/me/profile` |
| 혜택 후기 목록·상세 | `/reviews`, `/reviews/[id]`, 콘텐츠 상세 | `GET /api/public/reviews`, `GET /api/public/reviews/{id}` |
| 후기 작성 | `/contents/[id]/reviews/new` | `POST /api/me/reviews` |
| 내 후기 수정·삭제 | `/reviews/[id]` | `PUT`·`DELETE /api/me/reviews/{id}` |
| CSRF 토큰·상태 확인 | 공통 | `GET /api/auth/csrf`, `GET /api/health` |

찜 API는 로그인해야 사용할 수 있습니다. 화면은 상태를 바꾸는 요청에 CSRF 토큰을 자동으로 포함합니다.

## 화면만 개발 서버로 실행

`frontend-next/`에서 Next.js 개발 서버를 실행할 수 있습니다.

```bash
cd frontend-next
npm ci
npm run dev
```

개발 서버는 `/api` 요청을 `API_URL`(기본값 `http://localhost:8080`)로 전달합니다.
API가 다른 주소에서 실행 중이면 `API_URL=http://<주소>:<포트> npm run dev`처럼 지정합니다.

## 종료와 데이터 초기화

컨테이너를 중지합니다. DB 데이터는 named volume에 남습니다.

```bash
docker compose down
```

DB까지 완전히 삭제하고 초기 상태로 되돌릴 때만 다음 명령을 실행하세요. 이 명령은 로컬 PostgreSQL 볼륨의 데이터를 삭제합니다.

```bash
docker compose down -v
```

초기 SQL은 DB 볼륨이 처음 만들어질 때만 적용됩니다. SQL을 수정해도 기존 볼륨에는 자동으로 다시 적용되지 않습니다.

## Crawler 검토 대기 테이블

`crawler_posting_record`는 Flyway `V3__create_crawler_posting_record.sql`로 생성하며 API 시작 시 Flyway가 적용합니다. 기존 운영 DB에는 V1 baseline과 외부 Flyway Secret을 먼저 준비해야 합니다. 전용 `crawler_writer` 권한과 Flyway·Crawler Secret, 운영 적용 및 검증 순서는 [`db/operations/crawler-posting-record.md`](db/operations/crawler-posting-record.md)를 따르세요. `db/guljima-mz-portal-local.sql`은 로컬 DB를 처음 만들 때만 쓰는 초기화 파일이며 운영 마이그레이션으로 사용하지 않습니다.

## 현재 범위와 제한

- `LOCAL_DEMO`로 표시되는 화면 콘텐츠는 기능 확인용 가짜 데이터입니다. 실제 정책, 금융상품, 자격 조건이나 지원 금액을 안내하지 않습니다.
- 화면은 이메일 회원가입·로그인을 사용합니다. 데모 로그인은 Kakao OAuth 로그인이 아니며 화면에서 호출하지 않는 API로 남아 있고, 하나의 고정된 로컬 데모 사용자를 사용합니다. `DEMO_AUTH_ENABLED=false`로 비활성화할 수 있습니다.
- Kakao OAuth 자격 증명과 외부 정책 데이터 API는 아직 연결되어 있지 않습니다.
- 기본 쿠키 설정은 localhost HTTP 개발용입니다. HTTPS 운영 환경에 배포하려면 `APP_COOKIE_SECURE=true`와 운영용 보안·인증 구성을 별도로 적용해야 합니다.

## GitHub Actions 이미지 배포

MVP 동안 `main`을 대상으로 한 앱 PR, 즉 `dev`에서 `main`으로 올리는 PR에서만 API와 웹 이미지를 게시하지 않고 빌드합니다.
`dev` 대상 PR에서는 이 검사를 실행하지 않습니다.

PR 검사에는 GHCR 쓰기 권한이나 GitOps 인증 정보가 전달되지 않습니다.

앱 PR이 `main`에 병합되면 API와 웹 이미지를 소스 커밋의 짧은 SHA 태그로 GHCR에 게시하고, 각각의 digest를 기록합니다.

그다음 두 이미지의 tag와 digest를 갱신하는 PR을 GitOps `main`에 엽니다.
앱 Application과 workload manifests가 아직 `main`에 없으면 첫 이미지 PR에 게시된 image identity와 함께 추가합니다.

`main` PR을 GitOps `head-is-dev` 필수 검사에서 통과시키려면 같은 저장소의 bot branch와 승인된 앱 manifest 경로만 허용하는 검사가 `main`에 반영돼 있어야 합니다.
이 검사를 적용하는 초기 승격은 별도 준비 작업이며, GitOps ruleset의 required checks는 바꾸지 않습니다.

자동화는 GitOps 브랜치에 직접 push하거나 생성된 PR을 자동 병합하지 않습니다.
사람이 GitOps `main` PR을 병합하면 root Application이 변경을 발견해 Argo CD 동기화를 시작합니다.
각 이미지 갱신마다 별도의 GitOps `dev` → `main` 승격은 필요하지 않습니다.

### Actions 설정

- Actions variable `GITOPS_APP_ID`에 GitHub App ID를 설정합니다.
- Actions secret `GITOPS_APP_PRIVATE_KEY`에 해당 GitHub App의 private key를 설정합니다.
- GitHub App 설치 범위는 `homeServer-gitOps` 저장소로 제한합니다.
- 앱은 GitOps 저장소에서 `Contents: write`와 `Pull requests: write` 권한이 필요합니다.
- 워크플로는 해당 저장소만 대상으로 최소 권한의 설치 토큰을 발급합니다.
- GHCR 패키지의 공개 여부는 저장소 설정에서 별도로 관리합니다.

GitHub App 설정이 없으면 이미지 게시 이후 GitOps PR 생성 작업은 실패합니다.

설정을 추가한 뒤 실패한 workflow run을 다시 실행하면 GitOps PR을 만들 수 있습니다.
