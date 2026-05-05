import { BasePage } from './BasePage';

export class Top3Page extends BasePage {
  async selectTop3(contents: string[]) {
    await this.goto('/top3');
    for (const c of contents.slice(0, 3)) {
      await this.page.getByText(c).click();
    }
    await Promise.all([
      this.page.waitForResponse(
        (r) => r.url().includes('/api/top3') && r.request().method() === 'POST',
      ),
      this.page.getByRole('button', { name: '확인' }).click(),
    ]);
  }
}
