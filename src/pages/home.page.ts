import { Page, Locator, expect } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly loginButton: Locator;
  readonly mobileMenuButton: Locator;
  readonly firstArticleCard: Locator;

  constructor(page: Page) {
    this.page = page;
    // Mobile pakai getByRole('link', { name: 'Masuk' }) hasil codegen
    this.loginButton = page
      .getByTestId('btn-login')
      .or(page.getByRole('link', { name: 'Masuk' }))
      .or(page.getByRole('button', { name: /masuk|login/i }))
      .first();

    // Tombol grid menu di pojok kiri atas m.kumparan.com
    this.mobileMenuButton = page
      .getByTestId('btn-menu')
      .or(page.locator('header button').first());

    this.firstArticleCard = page
        .locator('a[href*="/kumparannews/"][href*="-"], a[href*="/kumparanbola/"][href*="-"], a[href*="/kumparanbisnis/"][href*="-"], a[href*="/kumparantech/"][href*="-"]')
        .first();
  }

  async goto() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
  }

  async openFirstArticle() {
    await expect(this.firstArticleCard).toBeVisible({ timeout: 15_000 });
    await this.firstArticleCard.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async openLoginModal() {
    if (await this.loginButton.isVisible()) {
        await this.loginButton.click();
        return;
    }

    // Fallback stabil untuk mobile web (m.kumparan.com/login)
    await this.page.goto('/login', { waitUntil: 'domcontentloaded' });
    }
}