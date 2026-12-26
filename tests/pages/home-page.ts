import type { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly news: Locator;
  readonly recentHeading: Locator;
  readonly posters: Locator;

  constructor(readonly page: Page) {
    this.news = page.getByRole('article');
    this.recentHeading = page.getByRole('heading', { name: /^(Ostatnio|Recently rated)$/ });
    this.posters = page.getByRole('link').filter({ hasText: /\d+\/10|bez oceny|not rated/ });
  }

  async goto(query = '') {
    await this.page.goto(`index.html${query}`);
  }
}
