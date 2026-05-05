import { test, expect } from '@playwright/test';
import { SignUpPage } from '../../pages/SignUpPage';
import { uniqueEmail } from '../../helpers/date';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('회원가입', () => {
  test('should 정상 정보로 회원가입 후 홈으로 이동', async ({ page }) => {
    const signUpPage = new SignUpPage(page);
    await signUpPage.signUp(uniqueEmail(), 'Test1234!', '테스트유저');
    await expect(page).toHaveURL('/home');
  });

  test('should 이미 가입된 이메일로 회원가입 시 에러 표시', async ({ page }) => {
    const signUpPage = new SignUpPage(page);
    await page.goto('/signup');
    await signUpPage.emailInput.fill(process.env.TEST_USER_EMAIL!);
    await signUpPage.passwordInput.fill('Test1234!');
    await signUpPage.nameInput.fill('중복유저');
    await signUpPage.submitButton.click();
    await signUpPage.expectError('이미 사용 중인 이메일입니다');
  });

  test('should 짧은 비밀번호 입력 시 유효성 에러 표시', async ({ page }) => {
    const signUpPage = new SignUpPage(page);
    await page.goto('/signup');
    await signUpPage.emailInput.fill(uniqueEmail());
    await signUpPage.passwordInput.fill('123');
    await signUpPage.nameInput.fill('유저명');
    await signUpPage.submitButton.click();
    await signUpPage.expectError('비밀번호는 8자 이상이어야 합니다');
  });
});
