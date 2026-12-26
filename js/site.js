/* Shared by every page: helpers, header, menu, footer, news and posters. */
const $ = selector => document.querySelector(selector);
const esc = value => String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const link = (href, text) => `<a href="${esc(href)}">${esc(text).replaceAll(" ", "&nbsp;")}&nbsp;&gt;&gt;</a>`;
const formatDate = date => new Date(typeof date === "string" ? `${date}T12:00` : date)
  .toLocaleDateString(LOCALE, { day: "numeric", month: "long", year: "numeric" });

/** localStorage that never throws (private mode, blocked storage). */
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(`site-${key}`)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(`site-${key}`, JSON.stringify(value)); } catch { /* storage unavailable */ } },
};

/* ---------- News ---------- */
const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;

function newsItem(item, heading) {
  const translated = LANG === "en" && item.en;
  const { title, text, linkText } = translated ? item.en : item;
  const image = item.image || (item.art && drawArt(item.art));
  const isNew = Date.now() - new Date(`${item.date}T00:00`) < NEW_FOR_MS;
  return `<article class="news ${image ? "" : "no-image"}" id="${esc(item.id)}">
    ${image ? `<img src="${esc(image)}" alt="">` : ""}
    <div><small>${formatDate(item.date)}</small>
      <div lang="${translated ? "en" : "pl"}"><${heading}>${esc(title)}${isNew ? `<span class="badge-new">${t("newBadge")}</span>` : ""}</${heading}>
      <p class="body-text">${esc(text)}</p>${item.link ? `<p>${link(item.link, linkText || t("readMore"))}</p>` : ""}</div></div>
  </article>`;
}
const newsList = (items, heading = "h3") => items.map(item => newsItem(item, heading)).join("") || `<p class="inner">${t("noNews")}</p>`;

/* ---------- Filmweb posters ---------- */
function poster(item) {
  const title = LANG === "en" && item.originalTitle || item.title;
  return `<a class="poster" href="${esc(item.link)}">
    <span class="cover">${item.poster ? `<img src="${esc(item.poster)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}<b class="rating">${item.rating ? `${item.rating}/10` : t("notRated")}</b></span>
    <b>${esc(title)}</b><small>${esc(item.year || "")}${item.favorite ? ` ♥ ${t("favorite")}` : ""}</small>
    ${item.ratedAt ? `<small>${formatDate(item.ratedAt)}</small>` : ""}${item.comment ? `<i lang="pl">${esc(item.comment)}</i>` : ""}</a>`;
}
function renderPosters(container, items) {
  container.innerHTML = items.map(poster).join("");
  container.querySelectorAll("img").forEach(img => { img.onerror = () => img.remove(); });
}

/* ---------- Header, menu, footer ---------- */
const PAGES = [["home", "index.html"], ["about", "about.html"], ["projects", "projects.html"], ["media", "media.html"]];

function switchLanguage(lang) {
  const url = new URL(location.href);
  lang === "en" ? url.searchParams.set("lang", "en") : url.searchParams.delete("lang");
  try { localStorage.setItem("site-lang", lang); } catch { /* the URL parameter still works */ }
  history.replaceState(null, "", url);
  location.reload();
}

function renderLayout() {
  const { page } = document.body.dataset;
  const current = page === "news" ? "home" : page;
  document.title = page === "home" ? CONFIG.name : `${t(page)} | ${CONFIG.name}`;

  $("#header").innerHTML = `<header>${headerScene()}
    <div class="brand"><a href="index.html">${esc(CONFIG.name)}</a><p>${esc(CONFIG.tagline[LANG])}</p></div>
    <div class="lang" role="group" aria-label="${t("language")}">
      <button lang="pl" aria-label="Polski" aria-pressed="${LANG === "pl"}">PL</button><button lang="en" aria-label="English" aria-pressed="${LANG === "en"}">EN</button></div></header>`;
  document.querySelectorAll(".lang button").forEach(button => { button.onclick = () => switchLanguage(button.lang); });

  $(".sidebar").innerHTML = `<nav aria-label="${t("menu")}"><ul>${PAGES.map(([id, href]) =>
    `<li><a href="${href}" ${id === current ? 'class="current" aria-current="page"' : ""}>${icon(id)}<span>${esc(t(id))}</span></a></li>`).join("")}</ul></nav>`;

  const visits = store.get("visits", 0) + 1;
  store.set("visits", visits);
  const digits = String(visits).padStart(5, "0").replace(/\d/g, "<b>$&</b>");
  $("#footer").innerHTML = `<footer><span class="digits">${t("visits")} ${digits}</span>
    <span>${t("updated")} ${new Date(document.lastModified).toLocaleDateString(LOCALE)}</span>
    <span><a href="mailto:${esc(CONFIG.email)}">${t("writeToMe")}</a><br>© ${new Date().getFullYear()} ${esc(CONFIG.name)}</span></footer>`;

  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll("[data-email]").forEach(el => { el.innerHTML = `<a href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a>`; });
  document.querySelectorAll("[data-portrait]").forEach(img => { img.src = CONFIG.photo || drawArt("portrait"); img.alt = t("portraitAlt"); });
}
renderLayout();
