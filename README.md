# 굶지마MZ 포털

청년을 위한 금융, 생활 혜택을 모아 보고, 마음에 드는 혜택을 찜하고, 써 본 후기를 나누는 웹 서비스입니다.

| 첫 화면 | 혜택 상세 | 혜택 후기 |
| :---: | :---: | :---: |
| <img src="docs/images/home.jpg" width="240" alt="분류 버튼과 혜택 목록, 찜한 만큼 채워진 밥그릇이 있는 첫 화면"> | <img src="docs/images/content.jpg" width="240" alt="받는 혜택과 기간을 맨 위에 보여 주는 혜택 상세 화면"> | <img src="docs/images/reviews.jpg" width="240" alt="작성자와 별점이 보이는 후기 목록 화면"> |

| 내 찜 | 회원가입 | 내 정보 |
| :---: | :---: | :---: |
| <img src="docs/images/favorites.jpg" width="240" alt="찜한 혜택 4개가 보이는 내 찜 화면"> | <img src="docs/images/signup.jpg" width="240" alt="관심 분야를 고르는 회원가입 마지막 단계"> | <img src="docs/images/mypage.jpg" width="240" alt="닉네임과 관심 분야를 바꿀 수 있는 내 정보 화면"> |

화면 속 사용자와 후기, 혜택은 모두 기능을 보여 주기 위한 예시입니다. 실제 정책이나 금융상품이 아닙니다.

## 목차

- [주요 기능](#주요-기능)
- [기술과 구성](#기술과-구성)
- [빠른 시작](#빠른-시작)
- [개발 환경](#개발-환경)
- [화면과 API](#화면과-api)
- [인증과 보안](#인증과-보안)
- [데이터베이스](#데이터베이스)
- [검사와 테스트](#검사와-테스트)
- [배포](#배포)
- [협업 방식](#협업-방식)
- [현재 범위와 제한](#현재-범위와-제한)

## 주요 기능

| 기능 | 내용 |
| --- | --- |
| 혜택 보기 | 분류별 목록과 상세를 봅니다. 상세는 받는 혜택과 기간을 맨 위에 보여 주고, 마감이 가까우면 `D-6`처럼 표시합니다. |
| 찜 | 혜택을 찜해 모아 봅니다. 찜할 때마다 첫 화면의 밥그릇이 차고, 5개면 가득 찹니다. |
| 후기 | 혜택마다 후기를 쓰고, 자신이 쓴 후기를 수정하거나 지웁니다. 제목과 내용은 필수, 별점은 선택입니다. |
| 회원 | 이메일로 가입하고 로그인합니다. 닉네임과 관심 분야를 바꾸거나 탈퇴할 수 있습니다. |
| 관심 분야 | 고르면 첫 화면이 그 분류부터 시작합니다. 고르지 않아도 됩니다. |

로그인하지 않아도 혜택과 후기를 볼 수 있습니다. 찜, 후기 작성, 내 정보는 로그인이 필요합니다.

## 기술과 구성

```mermaid
flowchart LR
    B[브라우저] -->|화면과 /api 요청| W[Next.js<br>frontend-next]
    W -->|/api rewrites| A[Spring Boot<br>backend]
    A --> D[(PostgreSQL 17)]
    C[외부 Crawler] -.->|검토 대기 자료| D
```

| 영역 | 기술 |
| --- | --- |
| 화면 | Next.js 16 (App Router), React 19, TypeScript, CSS Modules |
| API | Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA, Flyway |
| 데이터베이스 | PostgreSQL 17 |
| 실행과 배포 | Docker Compose, GitHub Actions, GHCR, Argo CD |

브라우저는 항상 같은 출처의 `/api` 경로만 호출하고, Next.js 서버가 이 요청을 API로 넘깁니다. 출처가 하나라서 CORS 설정 없이 로그인 쿠키와 CSRF 쿠키가 동작하고, API는 호스트에 직접 공개되지 않습니다.

### 폴더 구조

```text
.
├── backend/                Spring Boot API
│   └── src/main/
│       ├── java/kr/co/guljima/portal/
│       │   ├── domain/     auth, content, favorite, review, user
│       │   └── global/     보안 설정, JWT, 오류 응답, 상태 확인
│       └── resources/db/migration/   Flyway SQL
├── frontend-next/          Next.js 화면
│   └── src/
│       ├── app/            경로별 화면
│       ├── components/     공용 컴포넌트와 스타일
│       └── lib/            API 호출, 입력 검사, 공용 함수
├── db/
│   ├── *.sql               로컬 DB를 처음 만들 때 쓰는 SQL
│   ├── operations/         운영자가 직접 실행하는 SQL과 문서
│   └── migrations/         과거 MySQL 파일. 더는 쓰지 않음
├── docs/images/            README 이미지
├── scripts/                GitOps 이미지 참조 갱신 스크립트
└── compose.yaml            로컬 실행 구성
```

## 빠른 시작

Docker Engine과 Docker Compose v2.20.3 이상이 필요합니다. Java와 Node.js는 설치하지 않아도 됩니다.

**1. 환경 파일을 만듭니다.**

```bash
cp .env.example .env
```

**2. `.env`에서 `POSTGRES_PASSWORD`와 `JWT_SECRET`을 바꿉니다.** 임의의 값은 다음 명령으로 만들 수 있습니다.

```bash
openssl rand -hex 32
```

**3. 실행합니다.** 처음에는 이미지를 만드느라 시간이 걸립니다.

```bash
docker compose up --build -d
```

**4. 브라우저에서 <http://localhost:8080> 을 엽니다.** API 상태는 다음 명령으로 확인합니다.

```bash
curl http://localhost:8080/api/health
```

코드를 바꾼 뒤에는 `--build`를 붙여야 새 이미지로 실행됩니다. 바뀐 코드가 없으면 `docker compose up -d`로 충분합니다.

### 환경 변수

| 변수 | 용도 | 기본값 |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | DB 비밀번호 | **필수** |
| `JWT_SECRET` | 로그인 JWT 서명 키. 32바이트 이상 | **필수** |
| `POSTGRES_DB` | DB 이름 | `guljima_mz_portal` |
| `POSTGRES_USER` | DB 계정 | `portal_app` |
| `POSTGRES_PORT` | 호스트에 여는 DB 포트 | `5432` |
| `APP_PORT` | 호스트에 여는 화면 포트 | `8080` |
| `DEMO_AUTH_ENABLED` | 데모 로그인 API 사용 여부 | `true` |
| `APP_COOKIE_SECURE` | HTTPS에서만 로그인 쿠키를 보낼지 여부 | `false` |

`.env`는 Git에 커밋하지 마세요. DB는 처음 만들 때의 비밀번호를 기억하므로, 나중에 `POSTGRES_PASSWORD`만 바꾸면 API가 DB에 접속하지 못합니다.

### 종료와 초기화

| 명령 | 컨테이너 | DB 데이터 | 이미지 |
| --- | :---: | :---: | :---: |
| `docker compose stop` | 멈춤 | 유지 | 유지 |
| `docker compose down` | 삭제 | 유지 | 유지 |
| `docker compose down -v` | 삭제 | **삭제** | 유지 |
| `docker compose down -v --rmi local` | 삭제 | **삭제** | 직접 만든 이미지 삭제 |

`-v`로 지운 DB 데이터는 되돌릴 수 없습니다.

### 자주 생기는 문제

| 증상 | 해결 |
| --- | --- |
| `Set POSTGRES_PASSWORD in .env` | `.env`가 없거나 값이 비어 있습니다. 1번과 2번을 다시 확인합니다. |
| 포트가 이미 사용 중이라는 오류 | `.env`의 `APP_PORT`나 `POSTGRES_PORT`를 다른 값으로 바꿉니다. |
| 고친 코드가 화면에 보이지 않음 | `docker compose up --build -d`로 다시 실행합니다. |
| API가 DB 비밀번호 오류로 시작하지 않음 | DB를 만들 때와 비밀번호가 다릅니다. 원래 값으로 되돌리거나, 데이터를 버려도 되면 `docker compose down -v` 후 다시 실행합니다. |

## 개발 환경

### 화면만 고칠 때

Node.js 24가 필요합니다. 먼저 [빠른 시작](#빠른-시작)대로 전체를 실행해 둡니다. 개발 서버가 `/api` 요청을 Compose의 화면 서버를 거쳐 API로 보냅니다.

```bash
cd frontend-next
npm ci
npm run dev
```

<http://localhost:3000> 에서 코드를 고칠 때마다 바로 반영됩니다. `APP_PORT`를 바꿨다면 주소를 지정합니다.

```bash
API_URL=http://localhost:18080 npm run dev
```

`API_URL`은 `next build` 때 고정됩니다. 만들어진 이미지에 환경 변수로 넣어도 바뀌지 않습니다.

### API를 직접 실행할 때

Java 21이 필요합니다. DB만 Compose로 띄우고 저장소 루트에서 API를 실행합니다.

```bash
docker compose up -d postgres
```

```bash
set -a; source .env; set +a
export POSTGRES_HOST=localhost
export FLYWAY_USER="$POSTGRES_USER" FLYWAY_PASSWORD="$POSTGRES_PASSWORD" FLYWAY_BASELINE_ON_MIGRATE=true
cd backend && ./gradlew bootRun
```

API는 8080 포트를 씁니다. Compose의 `web`도 기본으로 8080을 쓰므로 함께 띄우려면 `APP_PORT`를 바꿉니다.

## 화면과 API

### 화면

| 경로 | 화면 | 로그인 |
| --- | --- | :---: |
| `/` | 첫 화면, 혜택 목록 | |
| `/contents/[id]` | 혜택 상세와 후기 | |
| `/contents/[id]/reviews/new` | 후기 쓰기 | 필요 |
| `/reviews` | 전체 후기 목록 | |
| `/reviews/[id]` | 후기 상세. 내 후기면 수정과 삭제 | |
| `/favorites` | 내 찜 | 필요 |
| `/mypage` | 내 정보, 로그아웃, 회원 탈퇴 | 필요 |
| `/login`, `/signup` | 로그인, 회원가입 | |

### API

| 메서드 | 경로 | 기능 |
| --- | --- | --- |
| `GET` | `/api/health` | 상태 확인 |
| `GET` | `/api/auth/csrf` | CSRF 토큰 받기 |
| `GET` | `/api/auth/me` | 로그인 상태 |
| `POST` | `/api/auth/signup` | 회원가입. 바로 로그인됨 |
| `POST` | `/api/auth/login` | 로그인 |
| `POST` | `/api/auth/demo-login` | 데모 로그인. 화면에서는 쓰지 않음 |
| `POST` | `/api/auth/logout` | 로그아웃 |
| `GET` | `/api/public/contents` | 혜택 목록 |
| `GET` | `/api/public/contents/{id}` | 혜택 상세 |
| `GET` | `/api/public/reviews` | 후기 목록. `?contentId=`로 한 혜택의 후기만 조회 |
| `GET` | `/api/public/reviews/{id}` | 후기 상세 |
| `POST` | `/api/me/reviews` | 후기 작성 |
| `PUT`, `DELETE` | `/api/me/reviews/{id}` | 내 후기 수정, 삭제 |
| `GET` | `/api/me/favorites` | 찜 목록 |
| `POST`, `DELETE` | `/api/me/favorites/{contentId}` | 찜 추가, 해제 |
| `GET`, `PUT`, `DELETE` | `/api/me/profile` | 내 정보 조회, 수정, 회원 탈퇴 |

권한은 경로의 앞부분으로 정합니다. `/api/public`, `/api/auth`, `/api/health`는 누구나, `/api/me`는 로그인한 사용자만 쓸 수 있고, 나머지는 모두 막습니다.

입력이 잘못됐거나 권한이 없을 때처럼 API가 직접 거절하는 오류는 화면에 그대로 보여 줄 수 있는 문구로 응답합니다.

```json
{ "message": "닉네임을 입력해 주세요." }
```

## 인증과 보안

- **로그인:** JWT를 `portal_jwt` HttpOnly 쿠키에 담고 30분 뒤 만료합니다. 서버 세션은 쓰지 않습니다.
- **계정 상태:** 요청마다 계정 상태를 확인합니다. 정지되거나 탈퇴한 계정은 JWT가 남아 있어도 바로 막힙니다.
- **CSRF:** `POST`, `PUT`, `DELETE` 요청은 `XSRF-TOKEN` 쿠키 값을 `X-XSRF-TOKEN` 헤더로 보내야 합니다. 로그인과 회원가입도 마찬가지입니다. 화면에서는 `lib/api.ts`가 처리합니다.
- **비밀번호:** BCrypt로 저장합니다. 8자 이상, 72바이트 이하만 받습니다.
- **회원 탈퇴:** 이메일, 비밀번호, 닉네임, 관심 분야, 찜을 지웁니다. 작성한 후기는 "탈퇴한 사용자" 이름으로 남습니다. 같은 이메일로 다시 가입할 수 있습니다.
- **데모 계정:** 여러 사람이 함께 쓰므로 정보 수정과 탈퇴를 막습니다.

API를 직접 호출할 때는 토큰을 먼저 받아야 합니다.

```bash
curl -s -c cookies.txt http://localhost:8080/api/auth/csrf > /dev/null
TOKEN=$(awk '$6 == "XSRF-TOKEN" { print $7 }' cookies.txt)
curl -b cookies.txt -c cookies.txt -X POST -H "X-XSRF-TOKEN: $TOKEN" \
  http://localhost:8080/api/auth/demo-login
```

## 데이터베이스

```mermaid
erDiagram
    portal_user ||--o{ favorite : "찜한다"
    content ||--o{ favorite : "찜된다"
    portal_user ||--o{ review : "쓴다"
    content ||--o{ review : "후기가 달린다"

    portal_user {
        bigint user_id PK
        varchar provider "EMAIL 또는 DEMO"
        varchar login_id "provider와 함께 유일"
        varchar password_hash "BCrypt"
        varchar nickname
        varchar interest "관심 분야, 선택"
        varchar status "ACTIVE, SUSPENDED, DELETED"
        timestamp created_at
    }
    content {
        bigint content_id PK
        varchar source_code "source_item_id와 함께 유일"
        varchar source_item_id
        varchar title
        varchar category
        varchar summary
        text body
        varchar source_url
        jsonb details "대상, 혜택, 기간 등"
        boolean is_published "공개 여부"
        timestamp approved_at
        timestamp updated_at
    }
    favorite {
        bigint user_id PK, FK
        bigint content_id PK, FK
        timestamp favorited_at
    }
    review {
        bigint review_id PK
        bigint content_id FK
        bigint user_id FK
        varchar title
        varchar body
        integer rating "1에서 5, 선택"
        timestamptz created_at
        timestamptz updated_at
    }
```

이 밖에 외부 Crawler가 쓰는 테이블이 있습니다. 화면이나 API에는 나오지 않습니다.

| 테이블 | 용도 |
| --- | --- |
| `crawler_posting_record` | 수집한 자료의 검토 대기열. 여기 있다고 공개되지 않음 |
| `crawler_source_page_state`, `crawler_source_item_state` | 수집한 페이지와 항목의 처리 상태 |
| `crawler_content_revision` | 공개 내용을 바꾼 이력 |

### 스키마 변경

스키마는 Flyway로만 바꿉니다. API가 시작할 때 `backend/src/main/resources/db/migration/`의 새 SQL을 적용하고, JPA가 엔티티와 맞는지 검사합니다. 맞지 않으면 시작하지 않습니다.

| 버전 | 내용 |
| --- | --- |
| V1 | `content`, `portal_user`, `favorite` 테이블 |
| V2 | 배포 확인용 빈 테이블 `flyway_deploy_probe` |
| V3 | Crawler 검토 대기열 `crawler_posting_record` |
| V4 | `content`의 출처 유일 키 |
| V5 | 구조화된 혜택 상세 `content.details`, Crawler 상태와 이력 테이블 |
| V6 | 후기 테이블 `review` |
| V7 | 관심 분야 `portal_user.interest` |

- 이미 병합된 버전 파일은 고치지 않고 새 `V<번호>__<설명>.sql`을 추가합니다.
- 이전 API와 새 API가 잠시 함께 실행되므로, 컬럼 삭제와 이름 변경은 이전 API가 내려간 뒤 따로 배포합니다.

### 로컬 DB

DB 볼륨을 처음 만들 때 다음 SQL을 순서대로 한 번 실행합니다. 이후 API가 이 상태를 V1로 등록하고 V2부터 적용합니다.

1. `db/guljima-mz-portal-local.sql`: V1 테이블과 샘플 혜택 5건
2. `db/dummy-contents.sql`: 더미 혜택 15건

이 SQL을 고쳐도 이미 있는 볼륨에는 적용되지 않습니다. 다시 적용하려면 `docker compose down -v`로 DB를 지워야 합니다.

## 검사와 테스트

| 대상 | 명령 | 내용 |
| --- | --- | --- |
| API | `cd backend && ./gradlew test` | 혜택 응답, 혜택 상세 형식, 계정 상태 테스트. H2 메모리 DB를 써서 Docker가 필요 없음 |
| API | `cd backend && ./gradlew bootJar` | 빌드 |
| 화면 | `cd frontend-next && npm run lint` | ESLint |
| 화면 | `cd frontend-next && npm run build` | 타입 검사와 빌드 |
| 스크립트 | `python3 -B scripts/test_update_gitops_image_refs.py` | GitOps 이미지 참조 갱신 테스트 |

H2 테스트는 엔티티로 테이블을 만들므로 Flyway SQL을 검사하지 않습니다. 스키마를 바꿨다면 Compose로 실행해 확인합니다. 화면과 후기, 내 정보 기능의 자동 테스트는 아직 없습니다.

## 배포

```mermaid
flowchart LR
    F[작업 브랜치] -->|PR| V[dev]
    V -->|PR, CI 검사| M[main]
    M -->|이미지 게시| G[GHCR]
    G -->|이미지 갱신 PR| O[GitOps 저장소]
    O -->|사람이 병합| K[Argo CD 배포]
```

1. `main` 대상 PR에서만 CI가 실행됩니다. 비밀값 검사, API와 화면 이미지 빌드, 화면 lint, 스크립트 테스트를 합니다. 백엔드 테스트는 포함되지 않으므로 직접 실행합니다.
2. `main`에 병합되면 두 이미지를 커밋의 짧은 SHA 태그로 GHCR에 게시합니다.
3. GitOps 저장소에 이미지 태그와 digest를 바꾸는 PR이 자동으로 열립니다.
4. 사람이 그 PR을 병합하면 Argo CD가 배포합니다. 자동으로 병합하지 않습니다.

<details>
<summary>운영 배포 전에 확인할 것</summary>

**DB 계정과 권한**

- API에는 `FLYWAY_USER`와 `FLYWAY_PASSWORD`가 필요합니다. 스키마를 바꿀 수 있는 계정을 Kubernetes Secret에서 환경 변수로 넣고, 앱이 쓰는 `POSTGRES_USER`는 데이터를 읽고 쓰는 계정으로 둡니다.
- 두 계정이 다르면 앱 계정에 `review`의 `SELECT`, `INSERT`, `UPDATE`, `DELETE` 권한이 있는지 확인합니다. 없으면 후기 API만 실패하고 혜택 조회와 로그인은 계속 동작합니다.
- 비밀번호를 저장소, 이미지, 명령 기록에 남기지 않습니다.

**Flyway를 처음 적용하는 운영 DB**

- 운영에서는 기준 버전을 자동으로 등록하지 않습니다. 실제 테이블과 데이터를 V1과 대조하고 백업을 확인한 다음, 운영자가 Flyway의 `baseline` 명령으로 버전 1을 등록합니다.
- 구조가 다르면 차이를 먼저 분석합니다. Secret이 준비되기 전에는 새 API 이미지를 배포하지 않습니다.
- 배포한 뒤 `flyway_schema_history`에서 적용한 버전의 성공 여부를 확인합니다.

**쿠키**

- HTTPS로 운영할 때는 `APP_COOKIE_SECURE=true`로 설정합니다.

**Crawler**

- Crawler 전용 계정과 권한 SQL은 자동으로 실행되지 않습니다. [검토 대기열 문서](db/operations/crawler-posting-record.md)와 [AI 보강 문서](db/operations/crawler-ai-enrichment.md)를 따릅니다.

</details>

<details>
<summary>GitHub Actions 설정</summary>

| 종류 | 이름 | 값 |
| --- | --- | --- |
| variable | `GITOPS_APP_ID` | GitHub App ID |
| secret | `GITOPS_APP_PRIVATE_KEY` | GitHub App의 private key |

- GitHub App은 `homeServer-gitOps` 저장소에만 설치하고 `Contents: write`와 `Pull requests: write` 권한을 줍니다.
- 설정이 없으면 이미지를 게시한 뒤 GitOps PR을 만드는 단계에서 실패합니다. 설정을 추가하고 실패한 실행을 다시 돌리면 됩니다.
- GitOps `main`의 `head-is-dev` 검사는 같은 저장소의 봇 브랜치와 승인된 앱 manifest 경로를 허용해야 합니다.
- PR 검사에는 GHCR 쓰기 권한과 GitOps 인증 정보를 주지 않습니다.
- GHCR 패키지의 공개 여부는 따로 관리합니다.

</details>

## 협업 방식

1. 작업할 내용을 이슈로 남깁니다.
2. `dev`에서 `종류/#이슈번호-설명` 브랜치를 만듭니다. 예: `feature/#49-reviews`
3. `종류(범위): 요약` 형식으로 커밋합니다. 예: `feature(api): 혜택 후기 API 추가`
4. `dev`로 PR을 올립니다. `dev`에 모인 변경은 `main`으로 가는 PR로 반영합니다. 두 브랜치에 직접 push하지 않습니다.

`.env`, 비밀번호, 키는 커밋하지 않습니다. CI가 추적 중인 파일을 모두 검사합니다.

## 현재 범위와 제한

- `[샘플]`이 붙은 혜택은 기능 확인용 가짜 데이터입니다. 실제 자격 조건이나 지원 금액을 안내하지 않습니다.
- AI 질문과 응답 기능은 아직 없습니다. [#52](https://github.com/HomeServer-PaaS/Dont_StarveMZ_web/issues/52)에서 진행합니다.
- 소셜 로그인과 비밀번호 찾기는 없습니다.
- 후기 목록은 페이지를 나누지 않고 전부 보여 줍니다.
