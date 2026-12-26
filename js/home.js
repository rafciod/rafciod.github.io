/* Home page: latest news and the most recent ratings. */
$("#news").innerHTML = newsList(NEWS.slice(0, 5));
$("#all-news").innerHTML = link("news.html", t("allNews"));
$("#all-ratings").innerHTML = link("media.html", t("allRatings"));
$("#more-about").innerHTML = link("about.html", t("more"));

const recent = ["movies", "series", "games"].flatMap(key => RATINGS[key] || []).sort((a, b) => b.ratedAt - a.ratedAt).slice(0, 8);
$("#recent-box").hidden = !recent.length;
renderPosters($("#recent"), recent);
