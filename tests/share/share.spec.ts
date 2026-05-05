import { test, expect } from '@playwright/test';

test.describe('공유 링크 생성 (인증)', () => {
  test('should 공유 링크를 생성하고 토큰을 반환받는다', async ({ page }) => {
    await page.goto('/share');
    await page.getByLabel('날짜').fill('2026-05-06');
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes('/api/shares') && r.status() === 201,
      ),
      page.getByRole('button', { name: '공유 링크 생성' }).click(),
    ]);
    const body = await response.json();
    expect(body.shareToken).toBeTruthy();
    await expect(page.getByTestId('share-link')).toBeVisible();
  });
});

test.describe('공유 일정 조회 (비인증)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('should 유효하지 않은 토큰으로 접근 시 에러 표시', async ({ page }) => {
    await page.goto('/share/invalid-token-xyz');
    await expect(page.getByRole('alert')).toContainText('공유 일정을 찾을 수 없습니다');
  });

  test('should 공유 페이지는 로그인 없이 접근 가능하다', async ({ page }) => {
    await page.goto('/share/any-token');
    await expect(page).not.toHaveURL('/login');
  });
});
