import { Page, Locator, expect } from '@playwright/test';

export class ArticlePage {
  readonly page: Page;
  readonly articleTitle: Locator;
  readonly likeButton: Locator;
  readonly shareButton: Locator;
  readonly commentInput: Locator;
  readonly reportButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.articleTitle = page.locator('h1').first();
    this.likeButton = page
      .getByTestId('btn-like')
      .or(page.getByRole('button', { name: /like|suka/i }))
      .first();
    this.shareButton = page
      .getByTestId('btn-share')
      .or(page.getByRole('button', { name: /share|bagikan/i }))
      .first();
    this.commentInput = page
      .getByTestId('input-comment')
      .or(page.getByPlaceholder(/komentar/i))
      .first();
    this.reportButton = page
      .getByTestId('btn-report')
      .or(page.getByRole('button', { name: /laporkan|report/i }))
      .first();
  }

  // Di src/pages/article.page.ts
    async verifyArticleLoaded() {
    // Tunggu URL berubah dari homepage ke halaman artikel/konten
    await this.page.waitForLoadState('domcontentloaded');
    const titleEl = this.page
        .locator('h1, [data-qa-id="story-title"], [data-qa-id="title"]')
        .first();

    await expect(titleEl).toBeVisible({ timeout: 15_000 });
    const titleText = await titleEl.innerText();
    expect(titleText.trim().length).toBeGreaterThan(5);
    }
}