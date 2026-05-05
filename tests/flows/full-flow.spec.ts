import { test, expect } from '@playwright/test';
import { TodoPage } from '../../pages/TodoPage';
import { Top3Page } from '../../pages/Top3Page';
import { SharePage } from '../../pages/SharePage';
import { today, testPrefix } from '../../helpers/date';

test.describe('ThreeFocus 전체 워크플로우', () => {
  const todos = [
    testPrefix('운동하기'),
    testPrefix('독서하기'),
    testPrefix('코딩하기'),
  ];

  test('should 할 일 생성 → Top3 선택 → 시각화 확인 → 공유 링크 생성', async ({ page }) => {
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

    // 3. 시각화 확인
    await page.goto('/visualization');
    await page.waitForLoadState('networkidle');
    await expect(page.getByTestId('timeline')).toBeVisible();

    // 4. 공유 링크 생성
    const sharePage = new SharePage(page);
    const token = await sharePage.createShare(today());
    expect(token).toBeTruthy();

    // 5. 비인증 상태로 공유 페이지 조회
    await page.context().clearCookies();
    await sharePage.viewShared(token);
    await expect(page.getByTestId('shared-schedule')).toBeVisible();
  });

  test('should 네트워크 오류 시 에러 상태를 표시한다', async ({ page }) => {
    await page.route('**/api/todos*', (route) => route.abort('failed'));
    await page.goto('/home');
    await expect(page.getByTestId('error-state')).toBeVisible();
  });

  test('should API 응답 데이터와 UI 렌더링이 일치한다', async ({ page }) => {
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/todos') && r.request().method() === 'GET',
      ),
      page.goto('/home'),
    ]);
    const fetchedTodos: Array<{ content: string }> = await response.json();
    for (const todo of fetchedTodos) {
      await expect(page.getByText(todo.content)).toBeVisible();
    }
  });
});
