/* Language: Polish by default, English on request.
   ?lang=en|pl in the URL wins and is remembered; otherwise the saved choice is used.
   Loaded in <head> so the page never flashes in the wrong language. */
const LANG = (() => {
  const requested = new URLSearchParams(location.search).get("lang");
  try {
    if (requested === "pl" || requested === "en") localStorage.setItem("site-lang", requested);
    return localStorage.getItem("site-lang") === "en" ? "en" : "pl";
  } catch { return requested === "en" ? "en" : "pl"; }
})();
document.documentElement.lang = LANG;

const LOCALE = { pl: "pl-PL", en: "en-GB" }[LANG];

const STRINGS = {
  pl: {
    home: "Strona główna", about: "O mnie", projects: "Projekty", media: "Gry i filmy", news: "Aktualności",
    latestNews: "Nowości", allNews: "wszystkie aktualności", noNews: "Brak aktualności.", newBadge: "NOWE", readMore: "czytaj dalej",
    recent: "Ostatnio", allRatings: "wszystkie oceny", contact: "Kontakt", more: "więcej", greeting: "Cześć, tu Rafał. Na co dzień testuję oprogramowanie.",
    portraitAlt: "Pikselowy portret: Rafał w kapeluszu i okularach", menu: "Menu", language: "Język",
    visits: "Twoje odsłony:", updated: "Ostatnia aktualizacja:", writeToMe: "Napisz do mnie",
    movies: "Filmy", series: "Seriale", games: "Gry", notRated: "bez oceny", favorite: "ulubione",
    ratingsFrom: "Moje ostatnie oceny z", asOf: "stan na", noRatings: "Nie ma tu jeszcze żadnych ocen.",
    loadingProjects: "Wczytuję projekty z GitHuba...", noProjects: "Nie ma tu jeszcze publicznych projektów.", githubDown: "GitHub chwilowo nie odpowiada. Projekty są tutaj:",
    myGithub: "mój GitHub", lastChange: "Ostatnia zmiana:", projectSite: "strona projektu", showReadme: "Pokaż README", loading: "Wczytuję...",
    noReadme: "Ten projekt nie ma README.", readmeError: "Nie udało się wczytać README. Zamknij i otwórz, żeby spróbować ponownie.",
  },
  en: {
    home: "Home", about: "About me", projects: "Projects", media: "Games & movies", news: "News",
    latestNews: "News", allNews: "all news", noNews: "No news yet.", newBadge: "NEW", readMore: "read more",
    recent: "Recently rated", allRatings: "all ratings", contact: "Contact", more: "more", greeting: "Hi, I'm Rafał. I test software for a living.",
    portraitAlt: "Pixel art portrait: Rafał in a hat and glasses", menu: "Menu", language: "Language",
    visits: "Your page views:", updated: "Last updated:", writeToMe: "Email me",
    movies: "Movies", series: "Series", games: "Games", notRated: "not rated", favorite: "favorite",
    ratingsFrom: "My latest ratings from", asOf: "as of", noRatings: "No ratings here yet.",
    loadingProjects: "Loading projects from GitHub...", noProjects: "No public projects here yet.", githubDown: "GitHub is not responding right now. You can find my projects here:",
    myGithub: "my GitHub", lastChange: "Last change:", projectSite: "project site", showReadme: "Show README", loading: "Loading...",
    noReadme: "This project has no README.", readmeError: "Could not load the README. Close and open it to try again.",
  },
};
const t = key => STRINGS[LANG][key];
