import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

const protectedRoutes = ['/home', '/top3', '/schedule', '/visualization', '/share'];

test.describe('인증 미들웨어 (proxy.ts)', () => {
  for (const route of protectedRoutes) {
    test(`should 비인증 상태 ${route} 접근 → /login 리다이렉트`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL('/login');
    });
  }

  test('should /share/[token] 은 비인증 상태에서도 접근 가능', async ({ page }) => {
    await page.goto('/share/public-token');
    await expect(page).not.toHaveURL('/login');
  });
});
