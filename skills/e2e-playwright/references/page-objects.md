# Page Object Model (POM)

ThreeFocus E2E 테스트의 Page Object 구조와 도메인별 구현 패턴.

## BasePage

```ts
// pages/BasePage.ts
import { Page } from '@playwright/test';

export abstract class BasePage {
  constructor(readonly page: Page) {}

  async goto(path: string) {
    await this.page.goto(path);
    await this.page.waitForLoadState('networkidle');
  }
}
```

## LoginPage / SignUpPage

```ts
// pages/LoginPage.ts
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
```

```ts
// pages/SignUpPage.ts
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
```

## TodoPage

```ts
// pages/TodoPage.ts
import { BasePage } from './BasePage';

export class TodoPage extends BasePage {
  readonly addButton = this.page.getByRole('button', { name: '할 일 추가' });
  readonly contentInput = this.page.getByLabel('할 일 내용');
  readonly saveButton = this.page.getByRole('button', { name: '저장' });

  async createTodo(content: string) {
    await this.addButton.click();
    await this.contentInput.fill(content);
    await Promise.all([
      this.page.waitForResponse(
        r => r.url().includes('/api/todos') && r.request().method() === 'POST'
      ),
      this.saveButton.click(),
    ]);
  }

  async deleteTodo(content: string) {
    const item = this.page.getByText(content);
    await item.hover();
    await item.getByRole('button', { name: '삭제' }).click();
    await this.page.waitForResponse(
      r => r.url().includes('/api/todos') && r.request().method() === 'DELETE'
    );
  }

  async getTodoContents(): Promise<string[]> {
    return this.page.getByTestId('todo-item').allTextContents();
  }
}
```

## Top3Page

```ts
// pages/Top3Page.ts
import { BasePage } from './BasePage';

export class Top3Page extends BasePage {
  async selectTop3(contents: string[]) {
    await this.goto('/top3');
    for (const c of contents.slice(0, 3)) {
      await this.page.getByText(c).click();
    }
    await Promise.all([
      this.page.waitForResponse(
        r => r.url().includes('/api/top3') && r.request().method() === 'POST'
      ),
      this.page.getByRole('button', { name: '확인' }).click(),
    ]);
  }
}
```

## SchedulePage

```ts
// pages/SchedulePage.ts
import { BasePage } from './BasePage';

export class SchedulePage extends BasePage {
  async assignSchedule(todoContent: string, timeSlotId: string) {
    await this.goto('/schedule');
    const card = this.page.getByTestId(`todo-card-${todoContent}`);
    const slot = this.page.getByTestId(`time-slot-${timeSlotId}`);

    const cardBox = await card.boundingBox();
    const slotBox = await slot.boundingBox();
    if (!cardBox || !slotBox) throw new Error('드래그 대상 요소를 찾을 수 없음');

    // @dnd-kit: mouse 이벤트 시퀀스로 드래그 시뮬레이션
    const { mouse } = this.page;
    await mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
    await mouse.down();
    await mouse.move(slotBox.x + slotBox.width / 2, slotBox.y + slotBox.height / 2, { steps: 10 });
    await mouse.up();

    await this.page.waitForResponse(r => r.url().includes('/api/schedules'));
  }
}
```

## SharePage

```ts
// pages/SharePage.ts
import { BasePage } from './BasePage';

export class SharePage extends BasePage {
  async createShare(date: string): Promise<string> {
    await this.goto('/share');
    await this.page.getByLabel('날짜').fill(date);
    const [response] = await Promise.all([
      this.page.waitForResponse(
        r => r.url().includes('/api/shares') && r.status() === 201
      ),
      this.page.getByRole('button', { name: '공유 링크 생성' }).click(),
    ]);
    const body = await response.json();
    return body.shareToken as string;
  }

  async viewShared(token: string) {
    await this.goto(`/share/${token}`);
  }
}
```

## 선택자 우선순위

| 우선순위 | 선택자 | 예시 |
|---------|--------|------|
| 1 | `getByRole` | `page.getByRole('button', { name: '저장' })` |
| 2 | `getByLabel` | `page.getByLabel('이메일')` |
| 3 | `getByText` | `page.getByText('완료')` |
| 4 | `getByTestId` | `page.getByTestId('todo-item')` |
| 5 (지양) | CSS | `page.locator('.submit-btn')` |

`data-testid` 속성은 프론트엔드 컴포넌트에 직접 추가해야 사용 가능.
