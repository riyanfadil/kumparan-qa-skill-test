import { test as base } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { ArticlePage } from '../pages/article.page';
import { LoginPage } from '../pages/login.page';

type KumparanFixtures = {
  homePage: HomePage;
  articlePage: ArticlePage;
  loginPage: LoginPage;
};

export const test = base.extend<KumparanFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  articlePage: async ({ page }, use) => {
    await use(new ArticlePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect } from '@playwright/test';