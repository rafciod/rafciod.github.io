import type { Locator, Page } from '@playwright/test';

export class ProjectsPage {
  readonly projects: Locator;
  readonly profileLink: Locator;

  constructor(readonly page: Page) {
    this.projects = page.getByRole('article');
    this.profileLink = page.getByRole('link', { name: /mój GitHub|my GitHub/ });
  }

  async goto(query = '') {
    await this.page.goto(`projects.html${query}`);
  }

  project(name: string) {
    return this.projects.filter({ has: this.page.getByRole('heading', { name }) });
  }

  /** Opens the README, or closes it if it is already open. */
  async toggleReadme(name: string) {
    await this.project(name).getByText('Pokaż README').click();
  }
}
