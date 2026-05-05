import { test, expect } from '@playwright/test';
import { TodoPage } from '../../pages/TodoPage';
import { testDate, testPrefix } from '../../helpers/date';

test.describe('할 일 관리', () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await page.goto('/home');
  });

  test('should 할 일을 생성하면 목록에 표시된다', async ({ page }) => {
    const content = testPrefix('새 할 일');
    await todoPage.createTodo(content);
    await expect(page.getByText(content)).toBeVisible();
  });

  test('should 할 일을 수정할 수 있다', async ({ page }) => {
    const original = testPrefix('수정 전');
    const updated = testPrefix('수정 후');
    await todoPage.createTodo(original);
    await page.getByText(original).dblclick();
    await page.getByLabel('할 일 내용').fill(updated);
    await page.keyboard.press('Enter');
    await expect(page.getByText(updated)).toBeVisible();
    await expect(page.getByText(original)).not.toBeVisible();
  });

  test('should 할 일을 삭제하면 목록에서 사라진다', async ({ page }) => {
    const content = testPrefix('삭제 대상');
    await todoPage.createTodo(content);
    await todoPage.deleteTodo(content);
    await expect(page.getByText(content)).not.toBeVisible();
  });

  test('should 날짜 변경 시 해당 날짜 할 일만 표시된다', async ({ page }) => {
    await page.getByLabel('날짜').fill(testDate());
    await page.waitForResponse((r) => r.url().includes('/api/todos'));
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });
});
