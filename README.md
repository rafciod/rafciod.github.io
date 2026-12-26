# rafciod.github.io

[![CI](https://github.com/rafciod/rafciod.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/rafciod/rafciod.github.io/actions/workflows/ci.yml)

Personal website styled after early-2000s web portals: beveled buttons, boxed columns and pixel art. Built with plain HTML, CSS and JavaScript, with no frameworks, runtime dependencies or build step. Tested with Playwright.

**Live site:** https://rafciod.github.io ([English version](https://rafciod.github.io/?lang=en))

![About page in English](docs/screenshot.png)

## Features

- **Two languages.** Polish by default, English via the PL/EN switch or `?lang=en`. The choice is remembered.
- **Projects from GitHub.** Public repositories and their READMEs are loaded from the GitHub API in the browser and cached for an hour.
- **Ratings from Filmweb.** Latest movie, series and game ratings with posters.
- **News.** Items are added in a local admin panel, optionally with an image and an English version.
- **Pixel art drawn in code.** The portrait, icons and header are blocks painted on a grid, not image files.

## Project structure

| Path | Contents |
| --- | --- |
| `*.html` | Pages: home, about, projects, games and movies, news archive |
| `css/style.css` | All styles; the color palette is at the top |
| `js/config.js` | Name, tagline, email and GitHub username |
| `js/i18n.js` | Language detection and interface translations |
| `js/site.js` | Shared layout, news and poster rendering |
| `js/pixel-art.js` | Drawings, icons and the header scene |
| `data/` | News and ratings, written by the admin panel |
| `tools/` | Admin panel (Python standard library only) |
| `tests/` | Playwright tests, fixtures and page objects |

## Running locally

Open `index.html` in a browser. No server is needed.

To manage content, start the admin panel (Python 3.9+), or double-click `PANEL.command` on macOS:

```sh
python3 tools/panel.py
```

The panel runs at `http://127.0.0.1:8123/panel` and is only available on your computer. It can add, edit and delete news, fetch ratings and publish changes by pushing to `main`.

To refresh the ratings without opening the panel:

```sh
python3 tools/panel.py --fetch
```

## Tests

Requires Node.js 22.13+. Visual tests also need Docker.

```sh
npm ci
npx playwright install
npm test
```

| Command | What it runs |
| --- | --- |
| `npm test` | Content and browser tests in all browsers |
| `npm run test:quick` | Content and browser tests in Chromium only |
| `npm run test:ui` | Playwright UI mode, for writing and debugging tests |
| `npm run test:visual` | Screenshot comparison in Docker |
| `npm run test:visual:update` | Accepts the current look as the new baseline |
| `npm run check` | Type checking, linting and formatting |

What is covered:

| Suite | Scope |
| --- | --- |
| `tests/e2e` | Language switch, navigation, news, projects, ratings and layout, including failures such as a GitHub outage or missing ratings |
| `tests/accessibility` | Automated WCAG 2.2 AA checks with axe on every page, in both languages |
| `tests/visual` | Screenshots of the main pages on desktop, tablet and phone |
| `tests/content` | The real files in `data/`: complete news and ratings, existing links, matching translations |
| `tests/smoke` | The live site after a deployment |

Browser tests run in Chromium, Firefox and WebKit, plus emulated Android and iPhone. They use mocked data, mocked GitHub responses and a fixed clock, so results do not depend on published content or other servers. Any request to an unmocked server and any uncaught page error fails the test.

Screenshots depend on the operating system's fonts, so baselines are always created in the Playwright Docker image that CI uses. Automated accessibility checks find only some problems and do not replace manual testing.

## Deployment

Every push and pull request runs the [CI workflow](.github/workflows/ci.yml): static checks, then all tests, one job per browser. A push to `main` is published to GitHub Pages only if everything passes, followed by a smoke test of the live site. For failed jobs, the Playwright report with traces is attached to the run.

## Notes

- Filmweb has no official public API. The panel uses undocumented endpoints that may change; if a request fails, the previously saved ratings are kept.
- The site was generated with [Claude](https://claude.com/claude-code).
