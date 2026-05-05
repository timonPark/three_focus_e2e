import { test, expect } from '@playwright/test';

test.describe('시각화', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/visualization');
  });

  test('should 시각화 페이지가 렌더링된다', async ({ page }) => {
    await expect(page.getByTestId('timeline')).toBeVisible();
  });

  test('should 날짜별 일정 데이터를 조회한다', async ({ page }) => {
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/schedules') && r.request().method() === 'GET',
      ),
      page.goto('/visualization'),
    ]);
    expect(response.status()).toBe(200);
  });

  test('should 시각화 페이지는 읽기 전용으로 편집 버튼이 없다', async ({ page }) => {
    await expect(page.getByRole('button', { name: '편집' })).not.toBeVisible();
  });
});
