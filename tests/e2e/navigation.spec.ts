import { expect, test } from '../support/test.ts';

test.describe('Navigation', () => {
  test('the menu leads to every section and marks the current one', async ({ page, layout }) => {
    await page.goto('index.html');

    for (const section of ['O mnie', 'Projekty', 'Gry i filmy']) {
      await layout.menuLink(section).click();
      await expect(layout.heading).toHaveText(section);
      await expect(layout.menuLink(section)).toHaveAttribute('aria-current', 'page');
      await expect(layout.menu.locator('[aria-current]')).toHaveCount(1);
    }
  });

  test('the site name leads back to the home page', async ({ page, layout }) => {
    await page.goto('projects.html');
    await page.getByRole('banner').getByRole('link', { name: 'Rafał Duda' }).click();

    await expect(layout.heading).toHaveText('Nowości');
  });

  test('the news archive belongs to the home section', async ({ news, layout }) => {
    await news.goto();

    await expect(layout.menuLink('Strona główna')).toHaveAttribute('aria-current', 'page');
  });

  test('the footer has a contact link and counts page views', async ({ page, layout }) => {
    await page.goto('index.html');
    await expect(layout.footer.getByRole('link', { name: 'Napisz do mnie' })).toHaveAttribute('href', /^mailto:.+@.+/);
    await expect(layout.footer).toContainText('00001');

    await page.reload();
    await expect(layout.footer).toContainText('00002');
  });
});
