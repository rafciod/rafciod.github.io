import { PAGES } from '../support/pages.ts';
import { expect, test } from '../support/test.ts';

test.describe('Layout', () => {
  for (const { path } of PAGES) {
    for (const lang of ['pl', 'en']) {
      test(`${path} (${lang}) has no horizontal scroll and no missing text`, async ({ page, layout }) => {
        await page.goto(`${path}?lang=${lang}`);
        await expect(layout.footer).toBeVisible();

        const overflow = await page.evaluate(() => {
          const { scrollWidth, clientWidth } = document.documentElement;
          return scrollWidth - clientWidth;
        });
        expect(overflow).toBeLessThanOrEqual(0);
        await expect(page.locator('body')).not.toContainText(/undefined|\[object|NaN|Invalid Date/);
      });
    }
  }
});
