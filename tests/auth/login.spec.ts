import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('로그인 (비인증)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('should 정상 자격증명으로 로그인 후 홈으로 이동', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(process.env.TEST_USER_EMAIL!, process.env.TEST_USER_PASSWORD!);
    await expect(page).toHaveURL('/home');
  });

  test('should 잘못된 비밀번호로 로그인 시 에러 표시', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await page.goto('/login');
    await loginPage.emailInput.fill(process.env.TEST_USER_EMAIL!);
    await loginPage.passwordInput.fill('wrongpassword');
    await loginPage.submitButton.click();
    await loginPage.expectError('이메일 또는 비밀번호가 올바르지 않습니다');
  });
});

test.describe('로그인 (인증 상태)', () => {
  test('should 이미 로그인 상태에서 /login 접근 시 /home 리다이렉트', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL('/home');
  });
});
