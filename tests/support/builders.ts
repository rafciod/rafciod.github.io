import type { NewsItem, Rating, Ratings, Repository } from './types.ts';

/** The moment every test runs at, unless it sets its own clock. */
export const NOW = new Date('2026-03-15T12:00:00+01:00');
const DAY_MS = 24 * 60 * 60 * 1000;

export const daysAgo = (days: number) => new Date(NOW.getTime() - days * DAY_MS);
const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/* Builders return valid defaults, so a test only states what matters to it. */

export function buildNews({ age = 30, ...overrides }: Partial<NewsItem> & { age?: number } = {}): NewsItem {
  return {
    id: `news-${age}`,
    date: isoDate(daysAgo(age)),
    title: `Wpis sprzed ${age} dni`,
    text: 'Treść wpisu.',
    image: '',
    link: '',
    linkText: '',
    ...overrides,
  };
}

export function buildRating({ age = 10, ...overrides }: Partial<Rating> & { age?: number } = {}): Rating {
  return {
    id: age,
    title: `Tytuł ${age}`,
    originalTitle: `Title ${age}`,
    year: 2025,
    poster: `https://fwcdn.pl/fpo/${age}.jpg`,
    rating: 7,
    favorite: false,
    comment: '',
    ratedAt: daysAgo(age).getTime(),
    link: `https://www.filmweb.pl/film/x-1-${age}`,
    ...overrides,
  };
}

export function buildRatings(overrides: Partial<Ratings> = {}): Ratings {
  return {
    user: 'tester',
    fetchedAt: '2026-03-15T08:00+01:00',
    movies: [buildRating({ age: 1, title: 'Diuna', originalTitle: 'Dune', rating: 8, favorite: true })],
    series: [buildRating({ age: 2, title: 'Rozdzielenie', originalTitle: 'Severance', rating: 9 })],
    games: [buildRating({ age: 3, title: 'Wiedźmin 3', originalTitle: 'The Witcher 3', rating: 10 })],
    ...overrides,
  };
}

export function buildRepository(overrides: Partial<Repository> = {}): Repository {
  const name = overrides.name ?? 'sample-project';
  return {
    name,
    full_name: `rafciod/${name}`,
    html_url: `https://github.com/rafciod/${name}`,
    description: 'A sample project',
    homepage: null,
    language: 'TypeScript',
    pushed_at: '2026-03-01T10:00:00Z',
    default_branch: 'main',
    fork: false,
    archived: false,
    ...overrides,
  };
}
