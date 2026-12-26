import type { Locator, Page } from '@playwright/test';

/** Elements shared by every page: header, menu, language switch and footer. */
export class SiteLayout {
  readonly heading: Locator;
  readonly menu: Locator;
  readonly footer: Locator;
  readonly polish: Locator;
  readonly english: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.menu = page.getByRole('navigation', { name: 'Menu' });
    this.footer = page.getByRole('contentinfo');
    this.polish = page.getByRole('button', { name: 'Polski' });
    this.english = page.getByRole('button', { name: 'English' });
  }

  menuLink(name: string) {
    return this.menu.getByRole('link', { name, exact: true });
  }
}
