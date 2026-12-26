import { expect, test } from '@playwright/test';
import { PAGES } from '../support/pages.ts';

/** A quick check of the deployed site with real data. Run with BASE_URL=https://rafciod.github.io/ */
test.describe('Live site', () => {
  for (const { path, pl } of PAGES) {
    test(`${path} opens without errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));

      const response = await page.goto(path);

      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(pl);
      await expect(page.getByRole('contentinfo')).toBeVisible();
      expect(errors).toEqual([]);
    });
  }

  test('real ratings are shown', async ({ page }) => {
    await page.goto('media.html');

    await expect(page.getByRole('link').filter({ hasText: '/10' }).first()).toBeVisible();
  });

  test('repository tooling is not published', async ({ request }) => {
    for (const path of ['tools/panel.py', 'package.json', 'tests/smoke/live.spec.ts']) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });
});
