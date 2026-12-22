import { test, expect } from '@playwright/test';

test.describe('Playwright Agent Generated — kumparan.com (Desktop & Mobile)', () => {
  test('AGENT-01: User can navigate from homepage to an article and read content', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const articleLink = page
      .locator(
        'a[href*="/kumparannews/"][href*="-"], a[href*="/kumparanbola/"][href*="-"], a[href*="/kumparanbisnis/"][href*="-"]'
      )
      .first();

    await expect(articleLink).toBeVisible({ timeout: 15_000 });
    await articleLink.click();

    const title = page
      .locator('h1, [data-qa-id="story-title"], [data-qa-id="title"]')
      .first();
    await expect(title).toBeVisible({ timeout: 15_000 });
    await expect(page).not.toHaveURL(/^https:\/\/(m\.)?kumparan\.com\/?$/);
  });

  test('AGENT-02: Login page displays form fields and security gate', async ({
    page,
  }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });

    const emailInput = page.getByPlaceholder(/email/i).first();
    const passwordInput = page.getByPlaceholder(/password|kata sandi/i).first();
    const submitBtn = page
      .getByTestId('btn-save')
      .or(page.getByRole('button', { name: /^masuk$/i }))
      .first();

    await expect(emailInput).toBeVisible({ timeout: 10_000 });
    await expect(passwordInput).toBeVisible({ timeout: 10_000 });
    await expect(submitBtn).toBeVisible({ timeout: 10_000 });
    // Production dilindungi Cloudflare Turnstile sehingga tombol disabled sebelum verifikasi
    await expect(submitBtn).toBeDisabled();
  });

  test('AGENT-03: Accessing non-existent route displays 404 handling page', async ({
    page,
  }) => {
    const response = await page.goto('/artikel-tidak-ditemukan-qa-agent-404');
    expect([404, 200]).toContain(response?.status() ?? 404);
    await expect(
      page.getByText(/404|tidak ditemukan|not found/i).first()
    ).toBeVisible({ timeout: 10_000 });
  });
});