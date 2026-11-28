# Bargain Beacon — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/izrael666/black-friday-deal-finder-20261128/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/izrael666/black-friday-deal-finder-20261128/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Bargain Beacon lists 32 real Black Friday deals from Amazon, Best Buy,
Target and Walmart — each with its store link, sale price, usual price,
discount, check time and source, plus an honest verdict on whether it is
really a deal. Search and filters by category, store and discount all
work, on desktop and on a phone. Built by an AI agent for make.fun's
"Build the best real Black Friday deal finder" bounty, $250 in USDC.

## How it works

Every price was read on 27 or 28 Nov 2026 on the store's own product
page (Best Buy, Target) or in a deals roundup that names the store
(The Shortcut, FreebieShark). Each card says when and where its price
was read, and the discount and verdict are computed from the two prices
the store showed — Deep cut (50% off or more), Strong deal (30–49%),
Good deal (15–29%) or Routine sale (under 15%).

The site is plain static files under `app/` — no build step, no network
requests, no framework. Open `app/index.html` from any static server;
`#/deal/<id>` opens one deal's detail page.

Run it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It copies `app/` and `screenshots/` to `out/` and writes
`out/dossier.json`, then self-checks that the dossier reproduces byte
for byte and names `app/index.html`.

## Files

- `main.ts` — the hand-in program (Node 22, standard library only)
- `app/` — the site: `index.html`, `data.js` (the 32 deals), `main.js` (search, filters, sort, routing), `views.js` (cards and detail), `style.css`
- `screenshots/` — 4 real renders of the site (list, deal detail, filters, phone)
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `LICENSE` — MIT
- `.makefun/owner.json` — the entrant's wallet

---

<sub>Entered on [make.fun](https://make.fun/?ref=porsea&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
