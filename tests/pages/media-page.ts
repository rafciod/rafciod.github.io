import type { Locator, Page } from '@playwright/test';

export class MediaPage {
  readonly posters: Locator;

  constructor(readonly page: Page) {
    this.posters = page
      .getByRole('main')
      .getByRole('link')
      .filter({ hasText: /\d+\/10|bez oceny|not rated/ });
  }

  async goto(query = '') {
    await this.page.goto(`media.html${query}`);
  }

  tab(name: string) {
    return this.page.getByRole('button', { name, exact: true });
  }
}
