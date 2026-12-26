/* Games & movies page: Filmweb ratings split into tabs. */
const TABS = ["movies", "series", "games"].filter(key => RATINGS[key]?.length);

function showTab(active) {
  $("#tabs").innerHTML = TABS.map(key => `<button data-tab="${key}" aria-pressed="${key === active}">${t(key)}</button>`).join("");
  $("#tabs").querySelectorAll("button").forEach(button => {
    button.onclick = () => { showTab(button.dataset.tab); $(`[data-tab=${button.dataset.tab}]`).focus(); };
  });
  renderPosters($("#posters"), RATINGS[active]);
}

if (TABS.length) {
  $("#source").innerHTML = `${t("ratingsFrom")} <a href="https://www.filmweb.pl/user/${encodeURIComponent(RATINGS.user)}">Filmweb</a>, ${t("asOf")} ${formatDate(RATINGS.fetchedAt.slice(0, 10))}.`;
  showTab(TABS[0]);
} else {
  $("#source").textContent = t("noRatings");
  $("#tabs").hidden = true;
}
