# sameerohri.com — notes for Claude

This repo is the public website (GitHub Pages, plain HTML, no build step). The rules for it
live with the code that feeds it: read `~/Developer/NCAAM/CLAUDE.md` (rules for the outputs)
and `~/Developer/NCAAM/README.md` (section 6, the website) before changing anything here.

Quick reminders:
- Every page keeps `noindex,nofollow,noarchive`. `robots.txt` allows crawling (Sameer's choice, 2026-11-12), so bots can fetch pages but search engines won't index them.
- Every page has link-preview tags and its own `preview.png` (1200×630).
- Test layouts at phone width; Sameer uses Firefox on Mac and iPhone.
- Data files under `ncaam/*/data/` are written and pushed by the NCAAM pipeline; don't edit
  them by hand.
- `movies/actors/` (acting careers rated by awards) is fed by the private Movies repo:
  `~/Developer/Movies/export_site_data.py` writes `movies/actors/data/honors.json`; read
  `~/Developer/Movies/README.md` first. Its `score.js` must match Movies' `score.py`
  (`export_site_data.py --check`). IMDb-derived numbers (film counts, IMDb IDs) are OK to
  publish there (Sameer, 2026-11-28: personal, non-commercial site); credit Wikipedia.
  When `score.js` changes, bump the `?v=` on its script tag in `movies/actors/index.html`.
  `movies/actors/peak-vs-career/` and `movies/actors/prime-vs-career/` (scatters vs career)
  read the same data and `score.js`, and share `movies/actors/scatter.js` + `scatter.css`
  (each page only passes its measure and labels). All three pages share one person's two
  charts from `movies/actors/charts.js` + `charts.css`; when any shared file changes, bump
  `?v=` on every page that loads it.
- `movies/directors/` (Director Ratings) is fed by Movies' `export_director_site.py --check`
  (its own `data/honors.json`) and loads `../actors/score.js`, `../actors/charts.js` and
  `../actors/charts.css`: when those change, bump `?v=` in `movies/directors/index.html` too, and
  rerun `export_director_site.py --check` after any `score.js` change.
  `movies/directors/peak-vs-career/` also loads `../../actors/scatter.js` + `scatter.css`
  (bump its `?v=` too); it supplies a hidden `#who`, since directors have no gender buttons.
- Every linked page has the navy top bar: `<link rel="stylesheet" href="/topbar.css?v=2" />` in
  the head and the `<nav class="topbar">` line right after `<body>` (copy it from any page). New
  pages get both; bump `?v=` everywhere when `topbar.css` or `topbar.js` changes. The hover menus'
  page lists live in `topbar.js`: add new pages there. No "Home" or section
  home page links (NCAAM, MLB, Movies) in page link lines; the bar has them. Section home pages: `/ncaam/`, `/mlb/`, `/movies/`.
  The MLB tables are `/mlb/projected-standings/` and `/mlb/playoff-odds/`; their data stays in `mlb/data/` (written by the MLB repo).
- How It Works pages: `/ncaam/how-it-works/`, `/mlb/how-it-works/`, `/movies/how-it-works/` (covers
  actors and directors; its points tables are typed in, so update them if the points change).
- Commit only files you changed (never `.claude/`), then push without asking.
