import { chromium, test as setup } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.test') });

const AUTH_STATE_PATH = path.resolve(__dirname, '.auth-state.json');

setup('authenticate', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
  });

  await page.goto('/login');
  await page.getByLabel('이메일').fill(process.env.TEST_USER_EMAIL!);
  await page.getByLabel('비밀번호').fill(process.env.TEST_USER_PASSWORD!);
  await Promise.all([page.waitForURL('/home'), page.getByRole('button', { name: '로그인' }).click()]);

  await page.context().storageState({ path: AUTH_STATE_PATH });
  await browser.close();
});
