# Copilot — Personal Finance App

Copilot is a mobile personal finance app built for iOS and Android. It gives you a clear, real-time picture of your financial life: where your money is, where it's going, and what's coming up. Everything is organized across six focused screens, accessible from a scrollable tab bar at the top of the app.

---

## Demo

<video src="https://github.com/user-attachments/assets/f1b6024d-de32-45dd-a7ee-161caa4ce5d0" width="600" controls></video>

---

## Overview

| Screen | Purpose |
|--------|---------|
| [Dashboard](#dashboard) | Financial snapshot and recent activity |
| [Accounts](#accounts) | Net worth tracking and account balances |
| [Transactions](#transactions) | Full transaction history with search and filters |
| [Categories](#categories) | Monthly spending breakdown by category |
| [Recurrings](#recurrings) | Monthly recurring payments and progress |
| [Investments](#investments) | Portfolio holdings and price history |

Plus a persistent **AI Chat** (top-right button) and **Settings** (top-left button) accessible from any screen.

---

## Navigation

The app opens on the Dashboard every time. At the top is a scrollable tab bar — swipe left or right to reveal more tabs, or tap any tab to jump to it directly. An animated pill indicator follows your active tab. The header has two persistent buttons: **⚙️ Settings** (top left) and **💬 Chat** (top right), accessible from any screen.

---

## Dashboard

<img src="screenshots/dashboard.jpeg" width="300" />

**Spending Chart** — Compares your spending this month to last month. A colored line traces your cumulative spending day by day against a dotted baseline for last month's pace. A pill badge shows whether you're ahead or behind: green if under, red if over.

**To Review** — A stacked card deck of your most recent transactions grouped by day (today, yesterday, and up to two days prior). Each card lists transactions with their category and amount. Tap **Mark as Reviewed** to dismiss a day from the stack. Cards peek behind each other so you can see how many are waiting.

**Budgets** — A horizontally scrollable row of donut charts, one per spending category. Each chart fills proportionally to how much you've spent this month, with the category emoji in the center.

**Upcoming Payments** — A horizontal scroll of your unpaid recurring payments for the month, sorted by due date, showing name, amount, and days until due.

---

## Accounts

<img src="screenshots/accounts.jpeg" width="300" />

**Net Worth Chart** — Your current net worth displayed prominently with the change (amount and percentage) from the start of the selected period. Switch between 1W / 1M / 3M / 6M / 1Y timeframes. Scrub the chart by dragging your finger to inspect your net worth at any point in the past — the value updates in real time.

**Account List** — All your accounts grouped by type: Credit Cards, Depository, Investments, Loans, and Other. Each row shows the institution, account name, last four digits, current balance, and 30-day change percentage.

---

## Transactions

<img src="screenshots/transactions.jpeg" width="300" /> <img src="screenshots/transactions_filter.jpeg" width="300" />

**Transaction List** — The complete ledger of all your financial activity, organized by date with labeled section headers. Each row shows the merchant name, category emoji, and amount.

**Search** — Type in the search bar to instantly filter transactions by merchant or description. Results update as you type.

**Category Filter** — Tap the filter icon to open a category picker. Select one or more categories to narrow the list. A badge on the filter button shows how many filters are active. Tap **Clear All** to reset.

---

## Categories

<img src="screenshots/categories.jpeg" width="300" />

**Spending Donut** — A color-coded donut chart showing each spending category as a proportional slice. Tap any slice to highlight it and see the category name and amount. Categories under 3% of total spending are automatically grouped into "Other" to keep the chart clean.

**Month Navigation** — Use the Previous / Next arrows to move between months. The chart and category list update instantly. Navigation is bounded — you can't go before your first transaction or past the current month.

**Category Breakdown** — A list below the chart showing each category with its emoji, name, total amount spent, and percentage of total spending for the month.

---

## Recurrings

<img src="screenshots/recurrings.jpeg" width="300" />

**Monthly Summary** — A card at the top showing Left to Pay (unpaid total), Total Paid, and a progress bar reflecting how far through the month's payments you are.

**Payment Grid** — All recurring payments in a three-column grid. Each card shows the emoji, name, amount, and expected day. Tap any card to toggle it between **paid** and **unpaid** — the summary totals update instantly.

---

## Investments

<img src="screenshots/investments_filter.jpeg" width="300" /> <img src="screenshots/investments_detail.jpeg" width="300" />

**Holdings List** — Your full portfolio with real-time prices and daily changes. Each row shows ticker, last price, day change % (green/red), quantity, equity value, and portfolio allocation.

**Sorting** — Tap the sort icon to order holdings by Last Price, Your Equity, Day Change %, or Name. Tap the same option again to toggle ascending/descending order.

**Holding Detail** — Tap any holding to see its current price, day change, a full price history chart with 1W / 1M / 3M / 6M / 1Y / All timeframes, and your position details. Scrub the chart to inspect the price at any historical point.

---

## AI Chat

<img src="screenshots/messages.jpeg" width="300" />

Tap the 💬 button in the header from any screen to open the Copilot AI assistant. Type your question, tap send, and the assistant responds. The chat history scrolls and shows a typing indicator while the response is being prepared.

---

## Settings

<img src="screenshots/settings.jpeg" width="300" /> <img src="screenshots/settings_arrange.jpeg" width="300" />

**Dark Mode** — Choose between Light, Dark, or System (follows your device setting). The theme applies immediately across the entire app.

**App Sections** — Customize which tabs appear in the tab bar and in what order. Hide sections you don't use or reorder them to match your priorities.

---

## Light & Dark Mode

Every screen is fully designed for both light and dark mode. Colors, backgrounds, charts, and text all adapt automatically based on your preference.

<img src="screenshots/dashboard.jpeg" width="300" /> <img src="screenshots/dashboard_dark_mode.jpeg" width="300" />
