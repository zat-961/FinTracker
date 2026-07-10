# Ledger — Personal Finance Tracker

A fully responsive, framework-free personal finance tracker. Log income and
expenses, set a monthly budget, and see exactly where your money goes —
built with nothing but HTML5, CSS3, and vanilla JavaScript (ES6+), with all
data persisted locally in the browser.

Built for **Full Stack Academy · MERN Program · Batch 14 · 10-Day JS Challenge**.

## Features

- **Dashboard** — current balance, all-time income/expense totals, this
  month's savings, a live budget summary, and your 5 most recent transactions.
- **Transactions** — full CRUD (add, edit, delete), filter by type, category,
  and month, and sort by date or amount.
- **Budget Planner** — set a monthly budget, track spending against it with
  a progress bar, and get warnings at 80% used and when you go over.
- **Reports** — pick any month to see income vs. expenses, net savings, and
  a category-by-category spending breakdown.
- **Local Storage persistence** — every transaction and budget survives a
  page reload or browser restart. No backend, no setup.

## Tech stack

- HTML5 (semantic markup, accessible forms and dialogs)
- CSS3 (custom properties/design tokens, Flexbox + Grid, mobile-first
  `@media` queries)
- JavaScript ES6+ (ES modules, arrow functions, destructuring — no
  frameworks or libraries)

## Project structure

```
project/
├── index.html
├── css/
│   ├── style.css        # tokens, resets, layout shell, nav, forms, modal
│   ├── dashboard.css     # cards, transaction list, budget bars, breakdowns
│   └── responsive.css    # mobile-first @media breakpoints
├── js/
│   ├── app.js            # entry point — wires DOM events to data + UI
│   ├── storage.js        # Local Storage read/write helpers
│   ├── transactions.js   # transaction CRUD, filtering, sorting
│   ├── budget.js         # monthly budget logic
│   ├── reports.js        # category + monthly aggregation
│   └── ui.js              # all DOM rendering
├── assets/
│   ├── icons/            # (icons are inline SVG in index.html/ui.js)
│   └── fonts/            # (fonts loaded via Google Fonts CDN)
└── README.md
```

## Design system

- **Palette**: pine green (`#24463B`) primary, warm sage paper background,
  muted green for income, terracotta for expenses, amber for budget warnings.
- **Type**: `Fraunces` for headings and the balance figure, `Inter` for UI
  text, `IBM Plex Mono` (tabular figures) for every money amount — so
  numbers read like a ledger.
- **Signature detail**: the balance card has a torn-receipt edge, tying the
  dashboard back to the idea of a paper trail.

## Running it locally

No build step, no dependencies. Open `index.html` in a browser, or serve it
with any static server, e.g. from the project root:

```bash
npx serve .
# or
python3 -m http.server 5500
```

Then visit the local URL it prints (e.g. `http://localhost:5500`).

## Setup in VS Code

1. Open the `project/` folder in VS Code.
2. Install the **Live Server** extension (optional but recommended).
3. Right-click `index.html` → **Open with Live Server**.
4. Start adding transactions — everything saves automatically to Local
   Storage as you go.

## Notes on data

- All data lives in your browser's Local Storage under the keys
  `ledger.transactions` and `ledger.budget`. Clearing site data will reset
  the app to empty.
- Budgets are stored per month (`YYYY-MM`), so past months keep their own
  budget history as you move forward.

## Bonus features attempted

- Month-scoped budgets (not just a single flat budget).
- Category breakdown with proportional bars in both the Budget and Reports
  views.
- Keyboard-accessible transaction rows (Enter/Space opens edit) and a
  focus-managed modal (Escape to close, focus returns to the amount field
  on open).
