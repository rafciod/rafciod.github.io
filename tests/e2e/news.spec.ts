import { buildNews } from '../support/builders.ts';
import { expect, test } from '../support/test.ts';

test.describe('News', () => {
  test('marks only items from the last seven days as new', async ({ news, mocks }) => {
    await mocks.news([buildNews({ age: 6, title: 'Świeży' }), buildNews({ age: 8, title: 'Stary' })]);
    await news.goto();

    await expect(news.item('Świeży')).toContainText('NOWE');
    await expect(news.item('Stary')).not.toContainText('NOWE');
  });

  test('shows the English version when there is one, otherwise the Polish original', async ({ news, mocks }) => {
    await mocks.news([
      buildNews({ age: 20, title: 'Przetłumaczony', en: { title: 'Translated', text: 'English text.', linkText: '' } }),
      buildNews({ age: 21, title: 'Tylko po polsku' }),
    ]);
    await news.goto('?lang=en');

    await expect(news.item('Translated')).toContainText('English text.');
    await expect(news.item('Tylko po polsku')).toBeVisible();
    // Screen readers need to know that the fallback is in another language.
    await expect(news.item('Tylko po polsku').locator('[lang="pl"]')).toBeVisible();
  });

  test('links to more information with a default label', async ({ news, mocks }) => {
    await mocks.news([buildNews({ link: 'https://example.com/' })]);
    await news.goto();

    await expect(news.items.getByRole('link', { name: 'czytaj dalej' })).toHaveAttribute(
      'href',
      'https://example.com/',
    );
  });

  test('treats content as text, not HTML', async ({ news, mocks }) => {
    const markup = '<img src=x onerror="throw new Error(1)">';
    await mocks.news([buildNews({ title: markup, text: markup })]);
    await news.goto();

    await expect(news.items.getByRole('heading')).toHaveText(markup);
    await expect(news.items.locator('img')).toHaveCount(0);
  });

  test('explains when there is no news', async ({ news, mocks }) => {
    await mocks.news([]);
    await news.goto();

    await expect(news.page.getByText('Brak aktualności.')).toBeVisible();
  });
});
