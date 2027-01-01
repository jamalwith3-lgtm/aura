# Design rules (Trading Academy site)

1. Look: a restrained research dashboard. Neutral greys, one accent (blue), no gradients, glow, glass, emoji or stock images.
2. Colour tokens live in css/app.css (`--bg`, `--panel`, `--text`, `--muted`, `--line`, `--accent`, `--up`, `--down`). Light and dark themes; all text pairs meet WCAG AA (4.5:1).
3. Gains use `--up` (green) with a "+" sign or up arrow; losses use `--down` (red) with a minus sign or down arrow. Never colour alone.
4. Spacing: 8-px scale only (4, 8, 16, 24, 32, 48 px via `--s1`..`--s6`).
5. Shape: 1-px borders `--line`, radius 6 px for panels and inputs, 4 px for chips. No shadows except focus rings.
6. Type: system font stack; numbers in the monospace stack with tabular figures (`.num`). Body 15 px, small 13 px, h1 22 px.
7. Tables: dense (28-32 px rows), right-aligned numbers, sticky header where long.
8. Icons: one inline-SVG set in js/app.js (`ICONS`), 24 viewBox, 1.75 stroke, `currentColor`, `aria-hidden` plus a text label.
9. Focus: visible 2-px accent outline on every interactive element; skip link first in the page; every control has a label.
10. Empty states: one neutral sentence saying what will appear and where it comes from. No fake numbers, no placeholder buttons.
11. Copy: plain, short, factual. Every return carries gross/net, backtest/live, period and costs.
12. Content files hold plain HTML (p, h3, ul, li, table, strong, code). No inline styles; the engine styles them.
13. Video: thumbnail first; the youtube-nocookie iframe loads only after a click.
14. Charts: canvas, drawn by js/chart.js with theme colours read from CSS variables; up candles hollow, down candles filled.
15. Layout: top bar + content column (max 1200 px); collapses to one column with a menu button below 720 px; works from 360 px.


Run 13 palette (replaces the blue accent above): one teal primary accent; one gold reward colour used only for XP, levels, streaks and badges; nine week colours on week tiles, progress bars, course-day bands and library topic chips; green/red with +/- signs for gains and losses. Rewards are for learning and discipline, never for trades or profits.
