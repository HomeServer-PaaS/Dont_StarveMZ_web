# 굶지마MZ 화면

Next.js로 만든 굶지마MZ의 화면입니다. 서비스 소개와 전체 실행 방법은 [저장소 README](../README.md)를 보세요.

## 명령

| 명령 | 내용 |
| --- | --- |
| `npm ci` | 패키지 설치. Node.js 24 필요 |
| `npm run dev` | 개발 서버. <http://localhost:3000> |
| `npm run lint` | ESLint |
| `npm run build` | 타입 검사와 빌드 |

개발 서버는 `/api` 요청을 `API_URL`(기본값 `http://localhost:8080`)로 넘깁니다. 이 값은 빌드할 때 고정됩니다.

## 코드 위치

| 위치 | 내용 |
| --- | --- |
| `src/app/<경로>/page.tsx` | 제목 같은 메타데이터만 정하는 서버 컴포넌트 |
| `src/app/<경로>/<이름>.tsx` | 실제 화면. 데이터는 브라우저에서 불러옴 |
| `src/components/` | 공용 컴포넌트와 CSS Modules |
| `src/lib/api.ts` | 모든 API 호출과 응답 타입 |
| `src/lib/validation.ts` | 입력 검사. 백엔드 규칙과 같아야 함 |
| `src/lib/interests.ts` | 관심 분야 목록. 백엔드 `Interest.java`와 같아야 함 |

## 지켜야 할 것

- API는 `src/lib/api.ts`로만 호출합니다. 상태를 바꾸는 요청은 CSRF 토큰을 처리하는 `change()`를 씁니다.
- 화면의 틀은 `Screen`, 불러오는 중과 실패는 `NotLoaded`, 오류 문구는 `Problem`을 씁니다.
- 주소의 ID를 읽는 화면은 `DynamicPage`로, 방문할 때마다 처음 상태여야 하는 화면은 `FreshOnVisit`으로 감쌉니다.
- 색은 `src/app/globals.css`의 CSS 변수를 씁니다. UI 라이브러리는 없습니다.
- 문구는 해요체로 씁니다.
- 이 버전의 Next.js는 이전과 다른 점이 많습니다. 코드를 쓰기 전에 [AGENTS.md](AGENTS.md)를 확인하세요.
