# 비즈니스 플로우 E2E 테스트

ThreeFocus 핵심 워크플로우: Todo → Top3 → Schedule → Visualization → Share.

## 전체 Happy Path 플로우

```ts
// tests/flows/full-flow.spec.ts
import { test, expect } from '../../fixtures/auth.fixture';
import { TodoPage } from '../../pages/TodoPage';
import { Top3Page } from '../../pages/Top3Page';
import { SchedulePage } from '../../pages/SchedulePage';
import { SharePage } from '../../pages/SharePage';

test.describe('ThreeFocus 전체 워크플로우', () => {
  const todos = ['[TEST] 운동하기', '[TEST] 독서하기', '[TEST] 코딩하기'];

  test('should 할 일 생성 → Top3 선택 → 시간 배치 → 공유 완료', async ({ page }) => {
    // 1. 할 일 생성
    const todoPage = new TodoPage(page);
    await page.goto('/home');
    for (const content of todos) {
      await todoPage.createTodo(content);
    }
    await expect(page.getByText(todos[0])).toBeVisible();

    // 2. Top3 선택
    const top3Page = new Top3Page(page);
    await top3Page.selectTop3(todos);
    await expect(page.getByTestId('top3-list')).toBeVisible();

    // 3. 시간 배치
    const schedulePage = new SchedulePage(page);
    await schedulePage.assignSchedule(todos[0], '09:00');
    await expect(page.getByTestId(`scheduled-${todos[0]}`)).toBeVisible();

    // 4. 시각화 확인
    await page.goto('/visualization');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText(todos[0])).toBeVisible();

    // 5. 공유 링크 생성
    const sharePage = new SharePage(page);
    const today = new Date().toISOString().split('T')[0];
    const token = await sharePage.createShare(today);
    expect(token).toBeTruthy();

    // 6. 비인증 상태로 공유 페이지 조회
    await page.context().clearCookies();
    await sharePage.viewShared(token);
    await expect(page.getByTestId('shared-schedule')).toBeVisible();
    await expect(page.getByText(todos[0])).toBeVisible();
  });
});
```

## Todo 도메인 테스트

```ts
// tests/todo/todo.spec.ts
import { test, expect } from '../../fixtures/auth.fixture';
import { TodoPage } from '../../pages/TodoPage';

test.describe('할 일 관리', () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await page.goto('/home');
  });

  test('should 할 일을 생성하면 목록에 표시된다', async ({ page }) => {
    await todoPage.createTodo('[TEST] 새 할 일');
    await expect(page.getByText('[TEST] 새 할 일')).toBeVisible();
  });

  test('should 할 일을 수정할 수 있다', async ({ page }) => {
    await todoPage.createTodo('[TEST] 수정 전');
    await page.getByText('[TEST] 수정 전').dblclick();
    await page.getByLabel('할 일 내용').fill('[TEST] 수정 후');
    await page.keyboard.press('Enter');
    await expect(page.getByText('[TEST] 수정 후')).toBeVisible();
    await expect(page.getByText('[TEST] 수정 전')).not.toBeVisible();
  });

  test('should 할 일을 삭제하면 목록에서 사라진다', async ({ page }) => {
    await todoPage.createTodo('[TEST] 삭제 대상');
    await todoPage.deleteTodo('[TEST] 삭제 대상');
    await expect(page.getByText('[TEST] 삭제 대상')).not.toBeVisible();
  });

  test('should 날짜 변경 시 해당 날짜 할 일만 표시된다', async ({ page }) => {
    await page.getByLabel('날짜').fill('2000-01-01');
    await page.waitForResponse(r => r.url().includes('/api/todos'));
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });
});
```

## Top3 도메인 테스트

```ts
// tests/top3/top3.spec.ts
import { test, expect } from '../../fixtures/auth.fixture';
import { Top3Page } from '../../pages/Top3Page';

test.describe('Top3 선택', () => {
  test('should 할 일을 Top3로 선택하고 확인할 수 있다', async ({ page }) => {
    const top3Page = new Top3Page(page);
    await top3Page.goto('/top3');
    const items = await page.getByTestId('todo-item').all();
    if (items.length >= 1) {
      await items[0].click();
      await page.getByRole('button', { name: '확인' }).click();
      await expect(page.getByTestId('top3-list')).toBeVisible();
    }
  });

  test('should 4개 이상 선택 시 경고를 표시한다', async ({ page }) => {
    const top3Page = new Top3Page(page);
    await top3Page.goto('/top3');
    const items = await page.getByTestId('todo-item').all();
    for (const item of items.slice(0, 4)) await item.click();
    await expect(page.getByRole('alert')).toContainText('최대 3개');
  });
});
```

## 공유 페이지 테스트

```ts
// tests/share/share.spec.ts
import { test, expect } from '@playwright/test';

test.describe('공유 페이지', () => {
  test('should 유효한 토큰으로 공유 일정 조회 가능', async ({ page }) => {
    await page.goto('/share/valid-test-token');
    await expect(page.getByTestId('shared-schedule')).toBeVisible();
  });

  test('should 유효하지 않은 토큰으로 접근 시 에러 표시', async ({ page }) => {
    await page.goto('/share/invalid-token-xyz');
    await expect(page.getByRole('alert')).toContainText('공유 일정을 찾을 수 없습니다');
  });

  test('should 공유 페이지는 로그인 없이 접근 가능', async ({ page }) => {
    await page.goto('/share/valid-test-token');
    await expect(page).not.toHaveURL('/login');
  });
});
```

## API 응답과 UI 동시 검증 패턴

```ts
test('should API 응답 데이터와 UI 렌더링이 일치한다', async ({ page }) => {
  const [response] = await Promise.all([
    page.waitForResponse(r => r.url().includes('/api/todos') && r.request().method() === 'GET'),
    page.goto('/home'),
  ]);
  const todos: Array<{ content: string }> = await response.json();
  for (const todo of todos) {
    await expect(page.getByText(todo.content)).toBeVisible();
  }
});
```

## 네트워크 실패 시나리오

```ts
test('should 네트워크 오류 시 에러 상태를 표시한다', async ({ page }) => {
  await page.route('**/api/todos*', route => route.abort('failed'));
  await page.goto('/home');
  await expect(page.getByTestId('error-state')).toBeVisible();
});
```
