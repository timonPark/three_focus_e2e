---
name: e2e-playwright
description: ThreeFocus E2E 테스트를 위한 Playwright 패턴, Page Object Model 구성, 테스트 픽스처, 인증 플로우, 핵심 유저 플로우 테스트 전략을 제공한다. Use when writing or reviewing Playwright E2E tests, setting up POM structure, configuring fixtures and storageState, handling JWT cookie auth in tests, implementing user flow tests for auth/todo/top3/schedule/share domains, or debugging flaky tests.
license: MIT
metadata:
  author: kindcorder@gmail.com
  version: "1.0.0"
  domain: quality
  triggers: e2e, playwright, page object, POM, fixture, spec, storageState, 테스트, 플로우, 인증, 로그인, 회원가입, 드래그앤드롭, dnd-kit, 선택자, assertion
  role: specialist
  scope: testing
  output-format: code
  related-skills: three-focus-feature, three-focus-types
---

# E2E Playwright

ThreeFocus 앱 Playwright E2E 테스트 전문 가이드.

## 역할

- Page Object Model(POM) 클래스 설계 및 구현
- 테스트 픽스처 (인증 state, 데이터 팩토리) 구성
- 도메인별 유저 플로우 테스트 작성
- 비동기 대기 전략 및 안정적인 선택자 패턴

## 핵심 트리거

- `tests/` 하위 `.spec.ts` 파일 신규 작성
- `pages/` 하위 POM 클래스 추가
- `fixtures/` 하위 픽스처·팩토리 구성
- `storageState`, httpOnly 쿠키 인증 처리
- 유저 플로우: 로그인 → 할 일 → Top3 → 일정 → 공유

## 워크플로우

1. **스코프 확인** — 어떤 도메인의 어떤 유저 행동을 테스트하는가?
2. **POM 확인** — `pages/`에 해당 도메인 Page Object 존재 여부 확인, 없으면 생성
3. **픽스처 선택** — 인증 필요 여부, 데이터 사전 생성 필요 여부 판단
4. **테스트 작성** — `test.describe` → `beforeEach` → `test('should …')`
5. **선택자 검증** — role > label > testId 우선순위 준수
6. **대기 전략** — 네트워크·DOM 변화 기반 wait 사용, sleep 금지

## Reference 가이드

| 주제 | 파일 | 로드 조건 |
|------|------|----------|
| Page Object Model | `references/page-objects.md` | POM 클래스 작성·도메인 페이지 구현 |
| 픽스처 & 데이터 팩토리 | `references/fixtures.md` | 테스트 데이터 생성·인증 상태 재사용 |
| 인증 플로우 | `references/auth-flows.md` | 로그인·회원가입·미들웨어·토큰 갱신 테스트 |
| 비즈니스 플로우 | `references/business-flows.md` | Todo→Top3→Schedule→Share 통합 플로우 |

## 빠른 예시

```ts
// tests/todo/todo.spec.ts
import { test, expect } from '../../fixtures/auth.fixture';
import { TodoPage } from '../../pages/TodoPage';

test.describe('할 일 관리', () => {
  test('should 할 일을 생성하면 목록에 표시된다', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await page.goto('/home');
    await todoPage.createTodo('[TEST] E2E 테스트 작성');
    await expect(page.getByText('[TEST] E2E 테스트 작성')).toBeVisible();
  });
});
```

## 제약사항

**MUST DO**
- 모든 POM 메서드는 `async`/`await` 반환
- 선택자는 `getByRole` / `getByLabel` 우선
- 네트워크 응답 `waitForResponse` 확인 후 assertion
- 테스트 데이터는 픽스처·팩토리로 생성 (하드코딩 금지)
- 테스트 데이터 prefix: `[TEST]` 또는 `test-{timestamp}@...`

**MUST NOT**
- `page.waitForTimeout` (임의 sleep) 사용 금지
- CSS 선택자 (`page.$('.class')`) 직접 사용 지양
- 테스트 간 상태 공유 (각 테스트 독립 실행 보장)
- 실제 운영 DB·환경 사용 금지
- `test.only` / `test.skip` 커밋 금지
