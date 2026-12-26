/* News page: full archive, with links to single items (#id). */
$("#news").innerHTML = newsList(NEWS);
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
