import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly emailInput = this.page.getByLabel('이메일');
  readonly passwordInput = this.page.getByLabel('비밀번호');
  readonly submitButton = this.page.getByRole('button', { name: '로그인' });

  async login(email: string, password: string) {
    await this.goto('/login');
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await Promise.all([
      this.page.waitForURL('/home'),
      this.submitButton.click(),
    ]);
  }

  async expectError(message: string) {
    await expect(this.page.getByRole('alert')).toHaveText(message);
  }
}
