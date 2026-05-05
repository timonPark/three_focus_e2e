import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignUpPage extends BasePage {
  readonly emailInput = this.page.getByLabel('이메일');
  readonly passwordInput = this.page.getByLabel('비밀번호');
  readonly nameInput = this.page.getByLabel('이름');
  readonly submitButton = this.page.getByRole('button', { name: '회원가입' });

  async signUp(email: string, password: string, name: string) {
    await this.goto('/signup');
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.nameInput.fill(name);
    await Promise.all([
      this.page.waitForURL('/home'),
      this.submitButton.click(),
    ]);
  }

  async expectError(message: string) {
    await expect(this.page.getByRole('alert')).toHaveText(message);
  }
}
