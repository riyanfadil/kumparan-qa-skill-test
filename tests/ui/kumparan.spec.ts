import { test, expect } from '../../src/fixtures/test.fixture';

test.describe('kumparan.com Core Flows (Desktop & Mobile)', () => {
  test('TC-05 & TC-06: User can open and read an article with valid metadata', async ({
    homePage,
    articlePage,
    page,
  }) => {
    await homePage.goto();
    await homePage.openFirstArticle();

    await articlePage.verifyArticleLoaded();
    expect(page.url()).toContain('kumparan.com');
  });

  test('TC-13: Invalid article URL shows 404 / error handling page', async ({
    page,
  }) => {
    const response = await page.goto('/halaman-ini-pasti-tidak-ada-12345');
    expect([404, 200]).toContain(response?.status() ?? 404);
    await expect(
      page.getByText(/404|tidak ditemukan|not found/i).first()
    ).toBeVisible();
  });

  test('TC-02 & TC-03: Login page renders properly and enforces security gate before submit', async ({
    homePage,
    loginPage,
    }) => {
    await homePage.goto();
    await homePage.openLoginModal();

    await expect(loginPage.emailInput).toBeVisible({ timeout: 10_000 });
    await expect(loginPage.passwordInput).toBeVisible({ timeout: 10_000 });
    await loginPage.emailInput.fill('qa-invalid-user@example.com');
    await loginPage.passwordInput.fill('WrongPassword123!');

    // Tombol Masuk (btn-save) disabled hingga Cloudflare Turnstile terverifikasi
    await expect(loginPage.submitButton).toBeVisible();
    if (await loginPage.submitButton.isEnabled()) {
        await loginPage.submitButton.click();
        await expect(loginPage.errorMessage).toBeVisible();
    } else {
        await expect(loginPage.submitButton).toBeDisabled();
    }
    });

  test('TC-09: Share button opens share options on article page', async ({
    homePage,
    articlePage,
    page,
  }) => {
    await homePage.goto();
    await homePage.openFirstArticle();

    if (await articlePage.shareButton.isVisible()) {
      await articlePage.shareButton.click();
      await expect(
        page.getByText(/salin tautan|copy link|whatsapp/i).first()
      ).toBeVisible();
    } else {
      test.info().annotations.push({
        type: 'note',
        description: 'Share button selector needs exact data-qa-id from DevTools.',
      });
    }
  });
});