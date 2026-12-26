import { devices } from '@playwright/test';
import { buildNews, buildRating, buildRatings } from '../support/builders.ts';
import { expect, test } from '../support/test.ts';

const PATHS = ['index', 'about', 'projects', 'media'];
const { viewport: phone } = devices['Pixel 7'];
const VIEWPORTS = { desktop: { width: 1280, height: 900 }, tablet: { width: 768, height: 1024 }, phone };

test.describe('Appearance', () => {
  test.beforeEach(async ({ mocks }) => {
    await mocks.news([buildNews({ age: 2, art: 'space', link: 'about.html' }), buildNews({ age: 40 })]);
    await mocks.ratings(buildRatings({ movies: [1, 5, 9, 12, 15].map((age) => buildRating({ age })) }));
  });

  for (const [device, viewport] of Object.entries(VIEWPORTS)) {
    for (const path of PATHS) {
      test(`${path} on ${device}`, async ({ page, layout }) => {
        await page.setViewportSize(viewport);
        await page.goto(`${path}.html`);
        await expect(layout.footer).toBeVisible();

        await expect(page).toHaveScreenshot(`${path}-${device}.png`, {
          fullPage: true,
          // The date comes from the server's file timestamp.
          mask: [layout.footer.getByText('Ostatnia aktualizacja')],
        });
      });
    }
  }
});
