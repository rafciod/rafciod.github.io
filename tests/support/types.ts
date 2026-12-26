export interface NewsTranslation {
  title: string;
  text: string;
  linkText: string;
}

export interface NewsItem extends NewsTranslation {
  id: string;
  date: string;
  image: string;
  art?: string;
  link: string;
  en?: NewsTranslation;
}

export interface Rating {
  id: number;
  title: string;
  originalTitle: string;
  year: number | null;
  poster: string;
  rating: number;
  favorite: boolean;
  comment: string;
  ratedAt: number;
  link: string;
}

export interface Ratings {
  user: string;
  fetchedAt: string;
  movies: Rating[];
  series: Rating[];
  games: Rating[];
}

/** The subset of the GitHub API response that the site uses. */
export interface Repository {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  pushed_at: string;
  default_branch: string;
  fork: boolean;
  archived: boolean;
}
