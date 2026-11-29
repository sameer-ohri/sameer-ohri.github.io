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
- `movies/acting/` (acting careers rated by awards) is fed by the private Movies repo:
  `~/Developer/Movies/export_site_data.py` writes `movies/acting/data/honors.json`; read
  `~/Developer/Movies/README.md` first. Its `score.js` must match Movies' `score.py`
  (`export_site_data.py --check`). IMDb-derived numbers (film counts, IMDb IDs) are OK to
  publish there (Sameer, 2026-11-28: personal, non-commercial site); credit Wikipedia.
  When `score.js` changes, bump the `?v=` on its script tag in `movies/acting/index.html`.
- Commit only files you changed (never `.claude/`), then push without asking.
