import { buildNews, buildRating, buildRatings } from '../support/builders.ts';
import { expect, test } from '../support/test.ts';

test.describe('Home page', () => {
  test('shows the five latest news items and links to the rest', async ({ home, news, mocks }) => {
    await mocks.news([1, 2, 3, 4, 5, 6].map((age) => buildNews({ age })));
    await home.goto();
    await expect(home.news).toHaveCount(5);
    await expect(home.news.first()).toContainText('Wpis sprzed 1 dni');

    await home.page.getByRole('link', { name: 'wszystkie aktualności' }).click();
    await expect(news.items).toHaveCount(6);
  });

  test('mixes movies, series and games and shows the eight most recent', async ({ home, mocks }) => {
    await mocks.ratings(
      buildRatings({
        movies: [1, 4, 7, 10].map((age) => buildRating({ age })),
        series: [2, 5, 8].map((age) => buildRating({ age })),
        games: [3, 6, 9].map((age) => buildRating({ age })),
      }),
    );
    await home.goto();

    await expect(home.posters).toContainText([1, 2, 3, 4, 5, 6, 7, 8].map((age) => `Tytuł ${age}`));
    await expect(home.posters).toHaveCount(8);
  });

  test('hides the ratings section when there are none', async ({ home, mocks }) => {
    await mocks.ratings({});
    await home.goto();

    await expect(home.news).toHaveCount(1);
    await expect(home.recentHeading).toBeHidden();
  });
});
