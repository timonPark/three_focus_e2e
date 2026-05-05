# 픽스처 & 데이터 팩토리

인증 상태 재사용과 테스트 데이터 생성 패턴.

## 인증 픽스처

```ts
// fixtures/auth.fixture.ts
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
```

## 글로벌 Setup — storageState

로그인을 테스트마다 반복하지 않으려면 `global-setup.ts`를 사용:

```ts
// fixtures/global-setup.ts
import { chromium } from '@playwright/test';

export default async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto(process.env.BASE_URL + '/login');
  await page.getByLabel('이메일').fill(process.env.TEST_USER_EMAIL!);
  await page.getByLabel('비밀번호').fill(process.env.TEST_USER_PASSWORD!);
  await page.getByRole('button', { name: '로그인' }).click();
  await page.waitForURL('/home');

  // httpOnly 쿠키 포함 저장
  await page.context().storageState({ path: 'fixtures/.auth-state.json' });
  await browser.close();
}
```

`playwright.config.ts`에 연결:

```ts
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['html'], ['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    storageState: 'fixtures/.auth-state.json',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /global-setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
  ],
});
```

## 데이터 팩토리

API를 직접 호출하여 테스트 데이터를 사전 생성:

```ts
// fixtures/DataFactory.ts
import { APIRequestContext } from '@playwright/test';

export class DataFactory {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private get headers() {
    return { Authorization: `Bearer ${this.token}` };
  }

  async createTodo(content: string, date: string) {
    const res = await this.request.post('/api/todos', {
      headers: this.headers,
      data: { content, date },
    });
    expect(res.status()).toBe(201);
    return res.json();
  }

  async setTop3(todoIds: number[], date: string) {
    const res = await this.request.post('/api/top3', {
      headers: this.headers,
      data: { todoIds, date },
    });
    return res.json();
  }

  async deleteTodo(todoId: number) {
    await this.request.delete(`/api/todos/${todoId}`, { headers: this.headers });
  }

  async cleanupTodos(todoIds: number[]) {
    await Promise.all(todoIds.map(id => this.deleteTodo(id)));
  }
}
```

## 데이터 격리 전략

### 방법 1: Prefix 격리 (권장)
```ts
const content = `[TEST] ${Date.now()} 할 일`;
// afterEach에서 getByText('[TEST]')로 찾아 삭제
```

### 방법 2: 날짜 격리
```ts
const testDate = '2020-01-01'; // 과거 날짜로 실사용 데이터와 분리
```

### 방법 3: 유저 격리
```ts
// 테스트별 유니크 계정 생성
const email = `test-${Date.now()}@threefocus.com`;
await request.post('/api/auth/sign-up', { data: { email, password: 'Test1234!', name: 'Test' } });
```

## API 픽스처 확장

```ts
// fixtures/api.fixture.ts
import { test as base, APIRequestContext } from '@playwright/test';
import { DataFactory } from './DataFactory';

type ApiFixtures = {
  factory: DataFactory;
};

export const test = base.extend<ApiFixtures>({
  factory: async ({ request, page }, use) => {
    // storageState에서 토큰 추출
    const cookies = await page.context().cookies();
    const token = cookies.find(c => c.name === 'token')?.value ?? '';
    const factory = new DataFactory(request, token);
    await use(factory);
  },
});
```

## .gitignore 추가 필수

```
fixtures/.auth-state.json   # 인증 쿠키 포함 — 커밋 금지
.env.test                   # 자격증명 — 커밋 금지
```
