import { BasePage } from './BasePage';

export class SharePage extends BasePage {
  async createShare(date: string): Promise<string> {
    await this.goto('/share');
    await this.page.getByLabel('날짜').fill(date);
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (r) => r.url().includes('/api/shares') && r.status() === 201,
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
