# 인증 플로우 E2E 테스트

ThreeFocus 인증(회원가입, 로그인, 로그아웃, 미들웨어, 토큰 갱신) 테스트 패턴.

## 회원가입 테스트

```ts
// tests/auth/signup.spec.ts
import { test, expect } from '@playwright/test';
import { SignUpPage } from '../../pages/SignUpPage';

test.describe('회원가입', () => {
  test('should 정상 정보로 회원가입 후 홈으로 이동', async ({ page }) => {
    const signUpPage = new SignUpPage(page);
    const email = `test-${Date.now()}@threefocus.com`;
    await signUpPage.signUp(email, 'Test1234!', '테스트유저');
    await expect(page).toHaveURL('/home');
  });

  test('should 이미 가입된 이메일로 회원가입 시 에러 표시', async ({ page }) => {
    const signUpPage = new SignUpPage(page);
    await page.goto('/signup');
    await signUpPage.emailInput.fill('existing@threefocus.com');
    await signUpPage.passwordInput.fill('Test1234!');
    await signUpPage.nameInput.fill('중복유저');
    await signUpPage.submitButton.click();
    await signUpPage.expectError('이미 사용 중인 이메일입니다');
  });

  test('should 짧은 비밀번호 입력 시 클라이언트 유효성 에러', async ({ page }) => {
    const signUpPage = new SignUpPage(page);
    await page.goto('/signup');
    await signUpPage.emailInput.fill('valid@threefocus.com');
    await signUpPage.passwordInput.fill('123');
    await signUpPage.nameInput.fill('유저명');
    await signUpPage.submitButton.click();
    await signUpPage.expectError('비밀번호는 8자 이상이어야 합니다');
  });
});
```

## 로그인 테스트

```ts
// tests/auth/login.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('로그인', () => {
  test('should 정상 자격증명으로 로그인 후 홈으로 이동', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(
      process.env.TEST_USER_EMAIL!,
      process.env.TEST_USER_PASSWORD!,
    );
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

  test('should 이미 로그인 상태에서 /login 접근 시 /home 리다이렉트', async ({ page }) => {
    // storageState로 이미 로그인된 상태
    await page.goto('/login');
    await expect(page).toHaveURL('/home');
  });
});
```

## 로그아웃 테스트

```ts
// tests/auth/logout.spec.ts
import { test, expect } from '../../fixtures/auth.fixture';

test.describe('로그아웃', () => {
  test('should 로그아웃 후 로그인 페이지로 이동', async ({ page }) => {
    await page.goto('/home');
    await page.getByRole('button', { name: '메뉴' }).click();
    await page.getByRole('menuitem', { name: '로그아웃' }).click();
    await expect(page).toHaveURL('/login');
  });

  test('should 로그아웃 후 보호 경로 접근 시 /login 리다이렉트', async ({ page }) => {
    await page.goto('/home');
    await page.getByRole('button', { name: '메뉴' }).click();
    await page.getByRole('menuitem', { name: '로그아웃' }).click();
    await page.goto('/home');
    await expect(page).toHaveURL('/login');
  });
});
```

## 인증 미들웨어 (proxy.ts) 테스트

ThreeFocus 프론트는 `proxy.ts`가 인증 게이트 역할 (`middleware.ts` 아님).

```ts
// tests/auth/middleware.spec.ts
import { test, expect } from '@playwright/test';

const protectedRoutes = ['/home', '/top3', '/schedule', '/visualization', '/share'];

test.describe('인증 미들웨어', () => {
  // storageState 없이 실행 (비인증 컨텍스트)
  test.use({ storageState: { cookies: [], origins: [] } });

  for (const route of protectedRoutes) {
    test(`should 비인증 상태 ${route} 접근 → /login 리다이렉트`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL('/login');
    });
  }

  test('should /share/[token] 은 비인증 상태에서도 접근 가능', async ({ page }) => {
    await page.goto('/share/some-token');
    await expect(page).not.toHaveURL('/login');
  });
});
```

## 토큰 갱신 (Refresh Token) 테스트

```ts
// tests/auth/token-refresh.spec.ts
import { test, expect } from '../../fixtures/auth.fixture';

test.describe('토큰 갱신', () => {
  test('should 401 응답 시 자동 갱신 후 재시도하여 정상 렌더링', async ({ page }) => {
    let callCount = 0;
    await page.route('**/api/todos*', async (route) => {
      callCount++;
      if (callCount === 1) {
        // 첫 번째 호출에 401 응답 시뮬레이션
        await route.fulfill({ status: 401, body: '{"message":"Unauthorized"}' });
      } else {
        await route.continue();
      }
    });

    await page.goto('/home');
    // 401 → refresh → 재시도 → 정상 렌더링 확인
    await expect(page.getByTestId('todo-list')).toBeVisible();
    expect(callCount).toBeGreaterThan(1);
  });
});
```

## httpOnly 쿠키 주의사항

- ThreeFocus 프론트는 `lib/actions/auth.ts`에서 httpOnly 쿠키로 토큰 관리
- `page.evaluate(() => document.cookie)`로 접근 불가
- 쿠키 확인: `page.context().cookies()`
- 쿠키 추가: `page.context().addCookies([{ name: 'token', value: '...', ... }])`
- `storageState`에는 cookies 배열이 포함되므로 글로벌 setup으로 저장하면 자동 유지
