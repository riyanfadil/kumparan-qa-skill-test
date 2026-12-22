import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page
      .getByTestId('input-email')
      .or(page.getByPlaceholder(/email/i))
      .first();
    this.passwordInput = page
      .getByTestId('input-password')
      .or(page.getByPlaceholder(/password|kata sandi/i))
      .first();
    this.submitButton = page
        .getByTestId('btn-save') // data-qa-id asli dari kumparan.com!
        .or(page.getByRole('button', { name: /^masuk$/i }))
        .first();
    this.errorMessage = page
      .getByTestId('error-message')
      .or(page.getByText(/salah|tidak valid|tidak ditemukan|wajib diisi/i))
      .first();
  }

  async login(email: string, password: string) {
    await expect(this.emailInput).toBeVisible({ timeout: 10_000 });
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.passwordInput.blur(); // trigger validasi form

    // Jika tombol masih disabled (misal validasi client-side), jangan paksa timeout 15s
    if (await this.submitButton.isEnabled()) {
        await this.submitButton.click();
    }
    }
}