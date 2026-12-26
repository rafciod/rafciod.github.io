/* Projects page: public GitHub repositories with their READMEs, cached for an hour. */
const API = "https://api.github.com/";
const CACHE_MS = 60 * 60 * 1000;

async function github(path, { html = false } = {}) {
  const cached = store.get(`gh:${path}`, null);
  if (cached && Date.now() - cached.time < CACHE_MS) return cached.data;
  try {
    const response = await fetch(API + path, { headers: { Accept: html ? "application/vnd.github.html" : "application/vnd.github+json" } });
    if (html && response.status === 404) return null;
    if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);
    const data = html ? await response.text() : await response.json();
    store.set(`gh:${path}`, { time: Date.now(), data });
    return data;
  } catch (error) {
    if (cached) return cached.data;
    throw error;
  }
}

/** Strips active content from README HTML and points relative URLs at the repository. */
function sanitizeReadme(html, repo) {
  const ALLOWED = ["href", "src", "alt", "title", "width", "height", "align", "colspan", "rowspan"];
  const branch = encodeURIComponent(repo.default_branch);
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,iframe,object,embed,form,link,meta,base,svg").forEach(el => el.remove());
  doc.querySelectorAll("*").forEach(el => {
    [...el.attributes].forEach(attr => { if (!ALLOWED.includes(attr.name)) el.removeAttribute(attr.name); });
    const resolve = (name, base) => {
      if (!el.hasAttribute(name)) return;
      try {
        const url = new URL(el.getAttribute(name), base);
        if (/^(https?|mailto):$/.test(url.protocol)) return el.setAttribute(name, url.href);
      } catch { /* invalid URL, removed below */ }
      el.removeAttribute(name);
    };
    resolve("href", `https://github.com/${repo.full_name}/blob/${branch}/`);
    resolve("src", `https://raw.githubusercontent.com/${repo.full_name}/${branch}/`);
  });
  return doc.body.childNodes;
}

const projectCard = (repo, index) => `<article class="project">
  <h2><a href="${esc(repo.html_url)}">${esc(repo.name)}</a>${repo.language ? `<span class="tag">${esc(repo.language)}</span>` : ""}</h2>
  ${repo.description ? `<p>${esc(repo.description)}</p>` : ""}
  <p class="note">${t("lastChange")} ${formatDate(Date.parse(repo.pushed_at))}${/^https?:/.test(repo.homepage || "") ? `, <a href="${esc(repo.homepage)}">${t("projectSite")}</a>` : ""}</p>
  <details data-index="${index}"><summary>${t("showReadme")}</summary><div class="readme"></div></details></article>`;

async function loadReadme(details, repo) {
  const target = details.querySelector(".readme");
  if (!details.open || target.dataset.loaded) return;
  target.textContent = t("loading");
  try {
    const html = await github(`repos/${repo.full_name}/readme`, { html: true });
    target.dataset.loaded = "true";
    if (html) target.replaceChildren(...sanitizeReadme(html, repo));
    else target.textContent = t("noReadme");
  } catch { target.textContent = t("readmeError"); }
}

(async () => {
  const container = $("#projects");
  const user = encodeURIComponent(CONFIG.github);
  const profile = link(`https://github.com/${user}`, t("myGithub"));
  try {
    const repos = (await github(`users/${user}/repos?sort=pushed&per_page=100`)).filter(repo => !repo.fork && !repo.archived);
    if (!repos.length) { container.innerHTML = `<p class="inner">${t("noProjects")} ${profile}</p>`; return; }
    container.innerHTML = `${repos.map(projectCard).join("")}<p class="inner">${profile}</p>`;
    container.querySelectorAll("details").forEach(details => { details.ontoggle = () => loadReadme(details, repos[details.dataset.index]); });
  } catch { container.innerHTML = `<p class="inner">${t("githubDown")} ${profile}</p>`; }
})();
