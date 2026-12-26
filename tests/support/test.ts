import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/home-page.ts';
import { MediaPage } from '../pages/media-page.ts';
import { NewsPage } from '../pages/news-page.ts';
import { ProjectsPage } from '../pages/projects-page.ts';
import { SiteLayout } from '../pages/site-layout.ts';
import { NOW } from './builders.ts';
import { SiteMocks } from './site-mocks.ts';

interface Fixtures {
  mocks: SiteMocks;
  layout: SiteLayout;
  home: HomePage;
  news: NewsPage;
  projects: ProjectsPage;
  media: MediaPage;
}

export const test = base.extend<Fixtures>({
  // Automatic: every test gets mocks, a fixed clock and a check for uncaught errors.
  mocks: [
    async ({ page, baseURL }, use) => {
      const mocks = new SiteMocks(page, baseURL!);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.clock.setFixedTime(NOW);
      await mocks.install();

      await use(mocks);

      expect.soft(errors, 'uncaught errors on the page').toEqual([]);
      expect.soft(mocks.unexpectedRequests, 'requests to unmocked external servers').toEqual([]);
    },
    { auto: true },
  ],
  layout: async ({ page }, use) => use(new SiteLayout(page)),
  home: async ({ page }, use) => use(new HomePage(page)),
  news: async ({ page }, use) => use(new NewsPage(page)),
  projects: async ({ page }, use) => use(new ProjectsPage(page)),
  media: async ({ page }, use) => use(new MediaPage(page)),
});

export { expect };
