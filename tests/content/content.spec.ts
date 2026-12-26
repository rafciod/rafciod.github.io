import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import type { NewsItem, Rating, Ratings } from '../support/types.ts';

/**
 * Checks the real files in data/, which the admin panel writes. The browser
 * tests use mocks, so this is what stops broken content from being published.
 */
const root = new URL('../../', import.meta.url);

function load<T>(path: string, name: string): T {
  const source = readFileSync(new URL(path, root), 'utf8');
  return JSON.parse(runInNewContext(`${source}; JSON.stringify(${name})`) as string) as T;
}

test.describe('Published content', () => {
  test('news items are complete', () => {
    const news = load<NewsItem[]>('data/news.js', 'NEWS');

    expect(new Set(news.map(({ id }) => id)).size, 'ids are unique').toBe(news.length);
    expect(
      news.map(({ date }) => date),
      'newest first',
    ).toEqual(
      news
        .map(({ date }) => date)
        .sort()
        .reverse(),
    );
    for (const { id, date, title, text } of news) {
      expect.soft(date, `${id}: date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect.soft(title, `${id}: title`).toMatch(/\S/);
      expect.soft(text, `${id}: text`).toMatch(/\S/);
    }
  });

  test('translated news items are complete', () => {
    const news = load<NewsItem[]>('data/news.js', 'NEWS');

    for (const { id, en } of news.filter((item) => item.en)) {
      expect.soft(en?.title, `${id}: English title`).toMatch(/\S/);
      expect.soft(en?.text, `${id}: English text`).toMatch(/\S/);
    }
  });

  test('news images and internal links exist', () => {
    const news = load<NewsItem[]>('data/news.js', 'NEWS');
    const files = news
      .flatMap(({ image, link }) => [image, link])
      .filter((link) => !/^(https?:|mailto:|#|$)/.test(link))
      .map((link) => link.replace(/[?#].*$/, ''));

    expect(files.filter((file) => !existsSync(new URL(file, root)))).toEqual([]);
  });

  test('ratings are complete', () => {
    const ratings = load<Ratings>('data/ratings.js', 'RATINGS');

    expect(ratings.user).toMatch(/\S/);
    expect(Date.parse(ratings.fetchedAt)).not.toBeNaN();
    const all: Rating[] = [...ratings.movies, ...ratings.series, ...ratings.games];
    for (const item of all) {
      expect.soft(item.title, `${item.id}: title`).toMatch(/\S/);
      expect.soft(item.originalTitle, `${item.id}: original title`).toMatch(/\S/);
      expect.soft(item.rating, `${item.title}: rating`).toBeGreaterThanOrEqual(0);
      expect.soft(item.rating, `${item.title}: rating`).toBeLessThanOrEqual(10);
      expect.soft(item.ratedAt, `${item.title}: date`).toBeGreaterThan(0);
      expect.soft(item.link, `${item.title}: link`).toMatch(/^https:\/\/www\.filmweb\.pl\//);
      expect.soft(item.poster, `${item.title}: poster`).toMatch(/^(https:\/\/fwcdn\.pl\/.+)?$/);
    }
  });

  test('both languages have the same translation keys', () => {
    const source = readFileSync(new URL('js/i18n.js', root), 'utf8');
    const literal = /const STRINGS = (\{[\s\S]*?\n\});/.exec(source)?.[1];
    const { pl, en } = runInNewContext(`(${literal})`) as Record<'pl' | 'en', Record<string, string>>;

    expect(Object.keys(en).sort()).toEqual(Object.keys(pl).sort());
    expect(Object.entries({ ...pl, ...en }).filter(([, text]) => !text.trim())).toEqual([]);
  });
});
