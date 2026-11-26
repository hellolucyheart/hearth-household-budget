# hearth-household-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/hellolucyheart/hearth-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/hellolucyheart/hearth-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth keeps a household's money in one calm place: what came in, what went out, what is left, and what is saved for. A working budget site — dashboard, transactions, budgets, bills, savings goals and insights — with real demo figures for a household of four, running entirely in your browser. Nothing leaves your device: data lives in localStorage, and you can export any month as CSV or reset the demo at any time.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no installs, no network — Node 22 and a browser are all it needs.

## What is inside

- `app/` — the site: `index.html`, `style.css`, and one JavaScript file per job (`data.js` for the demo figures, `store.js` for state and saving, `charts.js` for the SVG charts, `views.js` for the pages, `main.js` for routes and buttons, `format.js` for money and dates).
- `main.ts` — the program that hands the site in: it copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the site running: dashboard, transactions and budgets on desktop, dashboard on a phone.
- `shots.json` — which view each screenshot was taken of.

---

<sub>Entered on [make.fun](https://make.fun/?ref=68wvraae&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
