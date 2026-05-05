# ThreeFocus E2E Test Project

Playwright 기반 ThreeFocus 전체 유저 플로우 E2E 테스트 프로젝트.

## 연관 프로젝트

| 프로젝트 | 경로 | 설명 |
|----------|------|------|
| three_focus_front | `../three_focus_front` | Next.js 16 프론트엔드 (포트 3000) |
| three_focus_server | `../three_focus_server` | Spring Boot + Kotlin 백엔드 (포트 8080) |
| three_focus | `../three_focus` | PRD, 기획, 디자인 원본 |

## 기술 스택

| 역할 | 라이브러리 |
|------|-----------|
| E2E 프레임워크 | Playwright |
| 언어 | TypeScript |
| 패키지 매니저 | pnpm |
| 리포터 | HTML (로컬), list (CI) |

## 앱 도메인 및 API 매핑

```
회원가입/로그인 → 할 일(Todo) → Top3 선택 → 시간 배치 → 시각화 → 공유
```

| 도메인 | 프론트 경로 | 백엔드 API |
|--------|-----------|-----------|
| 인증 | `/login`, `/signup` | `POST /api/auth/sign-up`, `/api/auth/login` |
| 할 일 | `/home` | `GET/POST/PUT/DELETE /api/todos` |
| Top3 | `/top3` | `GET/POST /api/top3` |
| 시간 배치 | `/schedule` | `PUT/DELETE /api/schedules` |
| 시각화 | `/visualization` | `GET /api/schedules` |
| 공유 | `/share`, `/share/[token]` | `POST/GET /api/shares/{token}` |

## 폴더 구조

```
tests/           # 테스트 파일 (도메인별)
  auth/
  todo/
  top3/
  schedule/
  visualization/
  share/
  flows/         # 통합 플로우 테스트
pages/           # Page Object Model (POM)
fixtures/        # 인증 state, 데이터 팩토리
helpers/         # 공통 유틸리티
skills/          # Claude Code 스킬
playwright.config.ts
package.json
tsconfig.json
.env.test
```

## 개발 명령

```bash
pnpm test               # 전체 테스트 실행
pnpm test:headed        # 브라우저 보이게 실행
pnpm test:debug         # 디버그 모드
pnpm test:report        # HTML 리포트 열기
pnpm codegen            # Playwright 코드 생성기
```

## 환경 변수 (`.env.test`)

```
BASE_URL=http://localhost:3000
API_URL=http://localhost:8080
TEST_USER_EMAIL=test@threefocus.com
TEST_USER_PASSWORD=Test1234!
```

## 테스트 실행 전 조건

1. `three_focus_server`: `docker-compose up -d && ./gradlew bootRun`
2. `three_focus_front`: `pnpm dev`
3. 또는 `playwright.config.ts`의 `webServer` 옵션으로 자동 기동

## 스킬 사용 가이드

| 상황 | 스킬 |
|------|------|
| Playwright 테스트 작성 · POM · 픽스처 · 인증 · 플로우 | `/e2e-playwright` |

## 컨벤션

### 파일 명명

| 유형 | 패턴 | 예시 |
|------|------|------|
| 테스트 | `{도메인}.spec.ts` | `todo.spec.ts` |
| POM 클래스 | `{도메인}Page.ts` | `TodoPage.ts` |
| 픽스처 | `{도메인}.fixture.ts` | `auth.fixture.ts` |

### 테스트 구조

```ts
test.describe('도메인 명', () => {
  test.beforeEach(async ({ page }) => { /* 사전 조건 */ });
  test('should 기대 행동', async ({ page }) => { /* 테스트 */ });
});
```

### 선택자 우선순위

1. `getByRole` → 2. `getByLabel` → 3. `getByTestId` → 4. CSS (지양)

### 대기 전략

- `waitForURL`, `waitForResponse` 사용
- `page.waitForTimeout` (임의 sleep) **금지**

### 데이터 격리

- 테스트별 독립 유저 생성 또는 `storageState`로 인증 재사용
- 테스트 데이터는 날짜·prefix·유저로 격리 (`[TEST] ...`, `test-{timestamp}@...`)
- `afterEach`에서 생성 데이터 정리

### Assertion 원칙

```ts
await expect(locator).toBeVisible();         // UI 렌더링
await expect(locator).toHaveText('텍스트');   // 텍스트 검증
expect(response.status()).toBe(201);         // API 응답
```

단순 truthy assertion 금지 (`expect(x).toBeTruthy()` 지양)

## 주의사항

- **JWT 인증**: 프론트가 httpOnly 쿠키로 토큰 관리 → `storageState`에 쿠키 포함
- **DnD 테스트**: `@dnd-kit` 드래그는 `mouse` 이벤트 시퀀스로 시뮬레이션
- **Next.js 16**: 서버 컴포넌트 hydration 완료 후 인터랙션 시작
- **proxy.ts**: 인증 게이트는 `middleware.ts`가 아닌 `proxy.ts`가 담당
- **포트 충돌**: 서버(8080)·프론트(3000) 동시 기동 필수
