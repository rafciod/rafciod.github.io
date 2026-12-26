import type { Locator, Page } from '@playwright/test';

export class NewsPage {
  readonly items: Locator;

  constructor(readonly page: Page) {
    this.items = page.getByRole('article');
  }

  async goto(query = '') {
    await this.page.goto(`news.html${query}`);
  }

  item(title: string) {
    return this.items.filter({ has: this.page.getByRole('heading', { name: title }) });
  }
}
