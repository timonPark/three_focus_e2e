import { test, expect } from '@playwright/test';

test.describe('시간 배치', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/schedule');
  });

  test('should 시간 배치 페이지가 렌더링된다', async ({ page }) => {
    await expect(page.getByTestId('schedule-board')).toBeVisible();
  });

  test('should 날짜별 일정을 조회할 수 있다', async ({ page }) => {
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/schedules') && r.request().method() === 'GET',
      ),
      page.getByLabel('날짜').fill('2026-05-06'),
    ]);
    expect(response.status()).toBe(200);
  });

  test('should Top3에 없는 할 일은 배치 불가 상태로 표시된다', async ({ page }) => {
    const nonTop3Items = page.getByTestId('todo-card-disabled');
    const count = await nonTop3Items.count();
    if (count > 0) {
      await expect(nonTop3Items.first()).toBeDisabled();
    }
  });
});
