import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

type AuthFixtures = {
  authUser: { email: string; password: string };
};

export const test = base.extend<AuthFixtures>({
  authUser: async ({ page }, use) => {
    const credentials = {
      email: process.env.TEST_USER_EMAIL ?? 'test@threefocus.com',
      password: process.env.TEST_USER_PASSWORD ?? 'Test1234!',
    };
    const loginPage = new LoginPage(page);
    await loginPage.login(credentials.email, credentials.password);
    await use(credentials);
  },
});

export { expect } from '@playwright/test';
