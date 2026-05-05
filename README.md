# ThreeFocus E2E

ThreeFocus 앱의 전체 유저 플로우를 검증하는 Playwright E2E 테스트 프로젝트입니다.

## 연관 프로젝트

| 프로젝트 | 역할 | 포트 |
|----------|------|------|
| [three-focus-server](https://github.com/timonPark/three-focus-server) | Spring Boot + Kotlin API | 8080 |
| three_focus_front | Next.js 16 프론트엔드 | 3000 |

## 기술 스택

- **테스트 프레임워크**: [Playwright](https://playwright.dev/)
- **언어**: TypeScript
- **패키지 매니저**: pnpm

## 테스트 범위

| 도메인 | 테스트 파일 | 커버 내용 |
|--------|------------|----------|
| 인증 | `tests/auth/` | 회원가입, 로그인, 로그아웃, 미들웨어(proxy.ts) |
| 할 일 | `tests/todo/` | 생성, 수정, 삭제, 날짜 필터 |
| Top3 | `tests/top3/` | 선택, 저장, 조회 |
| 시간 배치 | `tests/schedule/` | 드래그 배치, 날짜별 조회 |
| 시각화 | `tests/visualization/` | 타임라인 렌더링, 읽기 전용 |
| 공유 | `tests/share/` | 링크 생성, 비인증 조회 |
| 통합 플로우 | `tests/flows/` | 전체 워크플로우 E2E |

## 프로젝트 구조

```
├── pages/           # Page Object Model (POM)
├── fixtures/        # 인증 state, 데이터 팩토리
├── helpers/         # 날짜, 테스트 데이터 유틸
├── tests/           # 도메인별 테스트 스펙
└── skills/          # Claude Code 스킬 (/e2e-playwright)
```

## 시작하기

### 사전 조건

- Node.js 20+, pnpm
- `three_focus_server` 실행 중 (포트 8080)
- `three_focus_front` 실행 중 (포트 3000)

### 설치

```bash
pnpm install
pnpm exec playwright install chromium
```

### 환경 변수 설정

`.env.test` 파일을 생성하고 아래 내용을 입력합니다:

```env
BASE_URL=http://localhost:3000
API_URL=http://localhost:8080
TEST_USER_EMAIL=test@threefocus.com
TEST_USER_PASSWORD=Test1234!
```

> `.env.test`는 `.gitignore`에 포함되어 있습니다. 직접 생성해야 합니다.

### 테스트 실행

```bash
# 전체 테스트
pnpm test

# 브라우저를 띄워서 실행
pnpm test:headed

# 디버그 모드
pnpm test:debug

# HTML 리포트 확인
pnpm test:report

# Playwright 코드 생성기
pnpm codegen
```

## 인증 방식

첫 실행 시 `setup` 프로젝트가 로그인을 수행하고 `fixtures/.auth-state.json`에 쿠키를 저장합니다.
이후 모든 테스트는 저장된 state를 재사용하여 로그인을 반복하지 않습니다.

비인증 테스트는 `test.use({ storageState: { cookies: [], origins: [] } })`로 명시적으로 선언합니다.

## 컨벤션

- **선택자 우선순위**: `getByRole` > `getByLabel` > `getByTestId` > CSS (지양)
- **대기 전략**: `waitForURL` / `waitForResponse` 사용, `waitForTimeout` 금지
- **테스트 데이터**: `[TEST]` prefix 또는 `test-{timestamp}@...` 형식으로 격리
- **파일 명명**: 테스트 `{도메인}.spec.ts` / POM `{도메인}Page.ts`
