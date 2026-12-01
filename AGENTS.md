# ShopLedger Agent Guide

## Stack

- Node.js using CommonJS modules.
- Express 4 with `body-parser` for JSON requests.
- Browser UI built with static HTML, CSS, and JavaScript using `XMLHttpRequest`.
- JSON-file persistence in `data/db.json` through synchronous filesystem calls.

## Module map

- `routes/products.js` lists products and active coupons.
- `routes/orders.js` lists, reads, creates, and cancels orders.
- `routes/customers.js` lists Khata accounts and records settlements.
- `routes/reports.js` serves d  ashboard and GST reports, pricing previews, and admin export.
- `lib/coupons.js` normalizes, validates, lists, and calculates coupon discounts.
- `lib/dates.js` formats dates, normalizes date keys, and derives fiscal years.
- `lib/inventory.js` finds products, checks sellable stock, changes stock, and summarizes inventory.
- `lib/invoice.js` recalculates invoice figures and renders printable invoice HTML.
- `lib/ledger.js` reads and updates Khata customer balances and settlements.
- `lib/orders.js` creates, finds, cancels, and filters orders.
- `lib/pricing.js` calculates checkout subtotal, discount, GST, and total.
- `lib/reports.js` builds dashboard summaries and reconciles ledger totals with invoice totals.
- `lib/store.js` reads and writes `data/db.json` and appends audit entries.
- `lib/tax.js` resolves item GST rates and splits GST into CGST and SGST.

## Commands

- Start the app: `npm start`
- Run tests: `node --test`

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed.

Allowed files: `lib/invoice.js` and, only if truly needed, `lib/tax.js`.
