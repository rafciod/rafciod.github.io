import { PAGES } from '../support/pages.ts';
import { expect, test } from '../support/test.ts';

test.describe('Language', () => {
  for (const { path, pl, en } of PAGES) {
    test(`${path} is Polish by default and available in English`, async ({ page, layout }) => {
      await test.step('Polish by default', async () => {
        await page.goto(path);
        await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
        await expect(layout.heading).toHaveText(pl);
        await expect(layout.polish).toHaveAttribute('aria-pressed', 'true');
      });

      await test.step('English after switching', async () => {
        await layout.english.click();
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await expect(layout.heading).toHaveText(en);
        await expect(layout.english).toHaveAttribute('aria-pressed', 'true');
      });
    });
  }

  test('the choice is remembered on other pages', async ({ page, layout }) => {
    await page.goto('index.html');
    await layout.english.click();
    await layout.menuLink('About me').click();

    await expect(page).toHaveURL(/about\.html$/);
    await expect(layout.heading).toHaveText('About me');
  });

  test('a shared ?lang=en link opens in English', async ({ page, layout }) => {
    await page.goto('about.html?lang=en');

    await expect(layout.heading).toHaveText('About me');
    await expect(page).toHaveTitle('About me | Rafał Duda');
  });

  test('switching back to Polish removes the parameter from the URL', async ({ page, layout }) => {
    await page.goto('about.html?lang=en');
    await layout.polish.click();

    await expect(layout.heading).toHaveText('O mnie');
    await expect(page).toHaveURL(/about\.html$/);
  });

  test('an unsupported language falls back to Polish', async ({ page, layout }) => {
    await page.goto('about.html?lang=de');

    await expect(layout.heading).toHaveText('O mnie');
  });

  test('the switch works when browser storage is blocked', async ({ page, layout }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Blocked', 'SecurityError');
        },
      });
    });
    await page.goto('about.html');
    await layout.english.click();

    await expect(layout.heading).toHaveText('About me');
  });

  test('only the text in the chosen language is visible', async ({ page }) => {
    const polish = page.getByText('Cześć, jestem Rafał.');
    const english = page.getByText("Hi, I'm Rafał.");

    await page.goto('about.html');
    await expect(polish).toBeVisible();
    await expect(english).toBeHidden();

    await page.goto('about.html?lang=en');
    await expect(english).toBeVisible();
    await expect(polish).toBeHidden();
  });
});
