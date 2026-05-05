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
        (r) => r.url().includes('/api/todos') && r.request().method() === 'POST',
      ),
      this.saveButton.click(),
    ]);
  }

  async deleteTodo(content: string) {
    const item = this.page.getByText(content);
    await item.hover();
    await item.getByRole('button', { name: '삭제' }).click();
    await this.page.waitForResponse(
      (r) => r.url().includes('/api/todos') && r.request().method() === 'DELETE',
    );
  }

  async getTodoContents(): Promise<string[]> {
    return this.page.getByTestId('todo-item').allTextContents();
  }
}
