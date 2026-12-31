# Trading Academy site

## Open it
Double-click `index.html`. It runs from your disk (file://) with no server and no install. Progress, quiz answers, journal and settings are saved in your browser (localStorage); use Settings > Export to keep a copy.

Your private plan page is `private/plan.html` (full series to the latest date). It is never part of the public copy.

## Pages
`#/today`, `#/course`, `#/course/<day>`, `#/sim` (bar replay), `#/sim/plan` (plan mode), `#/guide/<id>`, `#/library`, `#/tools`, `#/journal`, `#/glossary`, `#/settings`, `#/about`.

## For content agents
- Content files are classic scripts that set globals (schemas in academy/SHARED.md): `content/course.js`, `guide.js`, `library.js`, `glossary.js`, `market.js`, `strategies.js`. Plain HTML strings only (p, h3, ul, li, table, strong, code); no inline styles. Script tags, inline styles and event attributes are stripped on render.
- Strategy table values (`cagr`, `sharpe`, `maxdd`) are shown exactly as written: pre-format them, e.g. `"31.6%"`, and say gross/net, backtest/live, period and costs in `label`.
- Datasets: `data/<KEY>.js` sets `window.DATA["<KEY>"] = {t, o, h, l, c, v}` (unix seconds, columnar), each under 2 MB; add an entry to `data/manifest.js`. Optional manifest fields: `lot` (size step), `ppy` (bars per year for Sharpe), `fee` (default fee preset key).
- Rebuild starter data: `.venv/bin/python academy/bt/build_data.py` (datasets, plan, glossary, stubs if missing) and `.venv/bin/python academy/bt/build_library.py` (library from all ledgers).
- Test: `node academy/bt/selftest.js` (loads all content and data in a sandbox, checks schemas, unit-tests the simulator math).

## Publish (after the course is final)
1. Run `bash academy/site/build_public.sh`. It writes `academy/site_public/` without `private/`.
2. GitHub Pages: create a repository, upload the contents of `site_public/` (index.html at the top level), then Settings > Pages > Deploy from branch > `main` / root.
3. Netlify Drop: open https://app.netlify.com/drop and drag the `site_public` folder onto the page.
4. Before publishing, check the licence column on the About page: the QQQ daily file comes from Yahoo Finance and is marked "personal use; redistribution not confirmed". Replace or remove it for a public course.

## Content loading (Q1)
- First view loads only index.html, css, js, data/manifest.js and content/course_index.js (about 131 KB). Pages load their content by script tag when opened: course_w1..w9.js (one week of full lessons), guide.js + market.js + strategies.js, library.js, glossary.js.
- Rebuild course and guide files after editing research/course_part*.json or research/guide_*.json: `/projects/sandbox/.venv/bin/python academy/bt/build_content.py`. content/course.js is no longer loaded.
- Tests: `node academy/bt/selftest.js` (schemas, maths, first-view size, public build) and `node academy/bt/qa.js shots` (browser: all routes, simulator, quiz, mark done, journal CSV, public build, screenshots page_width_theme.png).
- Public build: `bash academy/site/build_public.sh` drops private/ and every dataset with redistribute = no (Yahoo QQQ, SPY, GLD, TLT) and writes a public manifest.

## Run 2 layout (S3, 31 Dec 2026)
- Navigation: `GROUPS` and `PAGES` in js/app.js. Learn (Today, Course, Guide, Glossary), Practice (Simulator, Tools, Journal), Library, Research, More (Settings, About, What's new, Site map). Desktop: left sidebar. Below 900 px: bottom tab bar with the 5 groups plus a page strip under the top bar.
- Routes: `#/today`, `#/course`, `#/course/<day>`, `#/guide/<id>`, `#/glossary/<term>`, `#/sim`, `#/tools`, `#/journal`, `#/library`, `#/library/<id>` (opens the detail panel), `#/research/<id>`, `#/new`, `#/sitemap`, `#/settings`, `#/about`.
- Search: js/search.js. Loads course_index, guide, library and glossary on first focus. `/` or Ctrl+K focuses; arrows and Enter pick; Esc closes.
- Lazy loading: the simulator code (js/engine.js, js/chart.js, js/sim.js, in that order) loads only on `#/sim` and `#/tools` (engine only). sim.js must keep registering `App.pages.sim` when it loads. Diagrams load js/visuals.js on first need.
- Content contract: day `visuals` (ids rendered by `window.VISUALS[id].render(el, ctx)`; unknown ids render nothing), `callouts` ({value, label, source}; a leading minus or plus colours the value red or green and adds an arrow), video `start`/`end` ("mm:ss" or "h:mm:ss"; shown as "Watch 12:30-31:00" and passed to the embed). Guide and research sections take `visuals` and `callouts` too.
- New content files: content/research.js (`window.RESEARCH`), content/changelog.js (`window.CHANGELOG`), content/config.js (`window.SITE_CONFIG.issuesUrl`; empty hides "Report a mistake").
- Offline: sw.js (stale-while-revalidate for same-origin files; videos and thumbnails always from the network), manifest.webmanifest, icons/. The service worker and manifest link are added only on http(s), never on file://.
- Offline over http: build_public.sh writes precache.js (every shipped file, content-hash version); sw.js precaches it so the whole public site works offline after the first visit. Test: `python3 -m http.server 8765 --directory academy/site_public & sleep 1; node academy/bt/qa_http.js; kill $!` (service worker control, then offline reloads of Today, a course day, the guide and the simulator).
- Screenshots of every page: `node academy/bt/shots_all.js` writes site/screenshots/final/<page>_<width>_<theme>.png (390 and 1440 px, light and dark) and two contact sheets.
- Public copy: build_public.sh adds noindex to every HTML file, drops private/ and non-redistributable datasets. Publish: `bash academy/publish.sh` (rebuild, set issuesUrl, push to jamalwith3-lgtm/trading-academy main, enable Pages). Not run yet: the repo does not exist.
- Library: `bt/build_library.py` reads academy/research/videos/*_ledger.csv first, then the run 1 ledgers; carries `readDepth` (from the read_depth column only; run 1 rows show "not recorded") and `start`/`end` from best_segment_start/end.

## Live site

https://jamalwith3-lgtm.github.io/aura/trading-academy/

Published by `bash academy/publish.sh` into the `trading-academy/` folder of the `aura` repo (gh-pages branch). Only that folder and one README line in `aura` are touched.
