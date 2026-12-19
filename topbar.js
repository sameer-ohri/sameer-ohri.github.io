/* Top bar menus: hovering NCAAM, MLB or Movies lists that section's pages (Sameer, 2026-12-18).
   One list for every page. Phones have no hover, so a tap goes to the section home page. */
(() => {
  const MENUS = {
    "/ncaam/": [
      ["Ratings", "/ncaam/ratings/"],
      ["Conferences", "/ncaam/conferences/"],
      ["Today\u2019s Games", "/ncaam/games-of-the-day/"],
      ["Daily Email", "/ncaam/daily-email/"],
      ["How It Works", "/ncaam/how-it-works/"],
    ],
    "/mlb/": [
      ["Projected Standings", "/mlb/projected-standings/"],
      ["Playoff Odds", "/mlb/playoff-odds/"],
      ["How It Works", "/mlb/how-it-works/"],
    ],
    "/movies/": [
      ["Actor Ratings", "/movies/actors/"],
      ["Actors: Peak vs. Career", "/movies/actors/peak-vs-career/"],
      ["Actors: Prime vs. Career", "/movies/actors/prime-vs-career/"],
      ["Director Ratings", "/movies/directors/"],
      ["Directors: Peak vs. Career", "/movies/directors/peak-vs-career/"],
      ["How It Works", "/movies/how-it-works/"],
    ],
  };
  for (const link of document.querySelectorAll(".topbar .links > a")) {
    const pages = MENUS[link.getAttribute("href")];
    if (!pages) continue;
    const item = document.createElement("span");
    item.className = "item";
    const menu = document.createElement("span");
    menu.className = "menu";
    for (const [label, href] of pages) {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = label;
      menu.append(a);
    }
    link.replaceWith(item);
    item.append(link, menu);
  }
})();
