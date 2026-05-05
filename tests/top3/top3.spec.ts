import { test, expect } from '@playwright/test';
import { Top3Page } from '../../pages/Top3Page';
import { testPrefix } from '../../helpers/date';

test.describe('Top3 선택', () => {
  test('should Top3를 선택하고 저장할 수 있다', async ({ page }) => {
    const top3Page = new Top3Page(page);
    await top3Page.goto('/top3');
    const items = await page.getByTestId('todo-item').all();

    if (items.length < 1) {
      test.skip(true, '테스트할 할 일 데이터 없음');
      return;
    }

    await items[0].click();
    await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/top3') && r.request().method() === 'POST',
      ),
      page.getByRole('button', { name: '확인' }).click(),
    ]);
    await expect(page.getByTestId('top3-list')).toBeVisible();
  });

  test('should 4개 이상 선택 시 경고를 표시한다', async ({ page }) => {
    const top3Page = new Top3Page(page);
    await top3Page.goto('/top3');
    const items = await page.getByTestId('todo-item').all();

    if (items.length < 4) {
      test.skip(true, '4개 이상의 할 일 데이터 필요');
      return;
    }

    for (const item of items.slice(0, 4)) await item.click();
    await expect(page.getByRole('alert')).toContainText('최대 3개');
  });

  test('should 날짜별 Top3를 조회할 수 있다', async ({ page }) => {
    const top3Page = new Top3Page(page);
    await top3Page.goto('/top3');
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/top3') && r.request().method() === 'GET',
      ),
      page.getByLabel('날짜').fill('2026-05-06'),
    ]);
    expect(response.status()).toBe(200);
  });
});
