import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { buildRepository } from '../support/builders.ts';
import { PAGES } from '../support/pages.ts';
import { expect, test } from '../support/test.ts';

const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
  const summary = violations.map(({ id, help, nodes }) => ({
    id,
    help,
    elements: nodes.map((node) => node.target.join(' ')),
  }));
  expect(summary).toEqual([]);
}

test.describe('Accessibility', () => {
  for (const { path } of PAGES) {
    for (const lang of ['pl', 'en']) {
      test(`${path} (${lang}) has no detectable WCAG AA violations`, async ({ page, layout }) => {
        await page.goto(`${path}?lang=${lang}`);
        await expect(layout.footer).toBeVisible();

        await expectNoViolations(page);
      });
    }
  }

  test('an open README has no detectable WCAG AA violations', async ({ projects, mocks }) => {
    const repository = buildRepository();
    await mocks.readme(repository, '<p>Run <code>npm test</code> and read the <a href="docs">docs</a>.</p>');
    await projects.goto();
    await projects.toggleReadme(repository.name);
    await expect(projects.page.getByText('npm test')).toBeVisible();

    await expectNoViolations(projects.page);
  });
});
