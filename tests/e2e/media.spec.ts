import { buildRating, buildRatings } from '../support/builders.ts';
import { expect, test } from '../support/test.ts';

test.describe('Games and movies', () => {
  test('tabs switch between movies, series and games', async ({ media }) => {
    await media.goto();
    await expect(media.tab('Filmy')).toHaveAttribute('aria-pressed', 'true');
    await expect(media.posters).toContainText(['Diuna']);

    for (const [tab, title] of [
      ['Seriale', 'Rozdzielenie'],
      ['Gry', 'Wiedźmin 3'],
    ] as const) {
      await media.tab(tab).click();
      await expect(media.tab(tab)).toHaveAttribute('aria-pressed', 'true');
      await expect(media.posters).toHaveCount(1);
      await expect(media.posters).toContainText(title);
    }
  });

  test('tabs keep focus when used with the keyboard', async ({ media }) => {
    await media.goto();
    await media.tab('Seriale').focus();
    await media.tab('Seriale').press('Enter');

    await expect(media.tab('Seriale')).toBeFocused();
    await expect(media.posters).toContainText('Rozdzielenie');
  });

  test('a poster shows the rating, details and a link to Filmweb', async ({ media }) => {
    await media.goto();

    await expect(media.posters).toContainText('8/10');
    await expect(media.posters).toContainText('ulubione');
    await expect(media.posters).toContainText('14 marca 2026');
    await expect(media.posters).toHaveAttribute('href', /^https:\/\/www\.filmweb\.pl\//);
  });

  test('uses original titles and English dates in English', async ({ media }) => {
    await media.goto('?lang=en');

    await expect(media.posters).toContainText('Dune');
    await expect(media.posters).toContainText('14 March 2026');
  });

  test('handles titles that were watched but not rated', async ({ media, mocks }) => {
    await mocks.ratings(buildRatings({ movies: [buildRating({ rating: 0 })] }));
    await media.goto();

    await expect(media.posters).toContainText('bez oceny');
    await expect(media.posters).not.toContainText('0/10');
  });

  test('hides categories without ratings', async ({ media, mocks }) => {
    await mocks.ratings(buildRatings({ games: [] }));
    await media.goto();

    await expect(media.tab('Seriale')).toBeVisible();
    await expect(media.tab('Gry')).toBeHidden();
  });

  test('explains when there are no ratings at all', async ({ media, mocks }) => {
    await mocks.ratings({});
    await media.goto();

    await expect(media.page.getByText('Nie ma tu jeszcze żadnych ocen.')).toBeVisible();
  });

  test('a poster that fails to load leaves no broken image', async ({ media, mocks }) => {
    await mocks.brokenPosters();
    await media.goto();

    await expect(media.posters).toContainText('Diuna');
    await expect(media.posters.locator('img')).toHaveCount(0);
  });
});
