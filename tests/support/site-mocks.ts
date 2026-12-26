import type { Page, Route } from '@playwright/test';
import { buildNews, buildRatings, buildRepository } from './builders.ts';
import type { NewsItem, Ratings, Repository } from './types.ts';

const POSTER =
  '<svg xmlns="http://www.w3.org/2000/svg" width="270" height="380"><path fill="#4a3a7a" d="M0 0h270v380H0z"/></svg>';
const CORS = { 'access-control-allow-origin': '*' };

/**
 * Replaces everything the site does not control: content edited in the admin
 * panel, the GitHub API and poster images. Tests stay deterministic and never
 * depend on what was published last or on someone else's servers.
 */
export class SiteMocks {
  /** URLs outside the site that no mock handled. Checked after every test. */
  readonly unexpectedRequests: string[] = [];
  repositoryRequests = 0;

  constructor(
    private readonly page: Page,
    private readonly baseURL: string,
  ) {}

  async install() {
    // Playwright tries the most recently added route first, so this one is the fallback.
    await this.page.route(
      (url) => url.origin !== new URL(this.baseURL).origin,
      async (route) => {
        this.unexpectedRequests.push(route.request().url());
        await route.abort();
      },
    );
    await this.page.route('https://fwcdn.pl/**', (route) =>
      route.fulfill({ contentType: 'image/svg+xml', body: POSTER }),
    );
    await this.news([buildNews()]);
    await this.ratings(buildRatings());
    await this.repositories([buildRepository()]);
  }

  async news(items: NewsItem[]) {
    await this.script('**/data/news.js', 'NEWS', items);
  }

  async ratings(ratings: Ratings | Record<string, never>) {
    await this.script('**/data/ratings.js', 'RATINGS', ratings);
  }

  async repositories(repositories: Repository[]) {
    await this.onRepositories((route) => route.fulfill({ json: repositories, headers: CORS }));
  }

  async repositoriesFail(status = 503) {
    await this.onRepositories((route) => route.fulfill({ status, json: { message: 'Unavailable' }, headers: CORS }));
  }

  async readme(repository: Repository, html: string) {
    await this.onReadme(repository, (route) => route.fulfill({ contentType: 'text/html', body: html, headers: CORS }));
  }

  async readmeFails(repository: Repository, status: number) {
    await this.onReadme(repository, (route) => route.fulfill({ status, body: '', headers: CORS }));
  }

  async brokenPosters() {
    await this.page.route('https://fwcdn.pl/**', (route) => route.abort());
  }

  private async script(url: string, name: string, value: unknown) {
    await this.page.route(url, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: `const ${name} = ${JSON.stringify(value)};` }),
    );
  }

  private async onRepositories(handler: (route: Route) => Promise<void>) {
    await this.page.route('https://api.github.com/users/*/repos?*', async (route) => {
      this.repositoryRequests += 1;
      await handler(route);
    });
  }

  private async onReadme(repository: Repository, handler: (route: Route) => Promise<void>) {
    await this.page.route(`https://api.github.com/repos/${repository.full_name}/readme`, handler);
  }
}
