import { sqliteTable, text, real, integer } from 'drizzle-orm/sqlite-core';

// ── meta ─────────────────────────────────────────────────────────────────────
// Used internally to track one-time operations (e.g. whether the DB is seeded).
export const metaTable = sqliteTable('meta', {
  key:   text('key').primaryKey(),
  value: text('value').notNull(),
});

// ── accounts ─────────────────────────────────────────────────────────────────
export const accountsTable = sqliteTable('accounts', {
  id:          text('id').primaryKey(),
  name:        text('name').notNull(),
  institution: text('institution').notNull(),
  type:        text('type').notNull(),       // AccountType union
  mask:        text('mask').notNull(),
  balance:     real('balance').notNull(),
  creditLimit: real('credit_limit'),         // nullable — only credit cards
  color:       text('color').notNull(),
});

// ── balance_snapshots ─────────────────────────────────────────────────────────
// One row per account per day. The BalanceSnapshot type used by screens
// (Record<accountId, balance> keyed by date) is reconstructed by the hook.
export const balanceSnapshotsTable = sqliteTable('balance_snapshots', {
  id:        text('id').primaryKey(),        // `${accountId}_${date}`
  accountId: text('account_id').notNull(),
  date:      text('date').notNull(),         // "YYYY-MM-DD"
  balance:   real('balance').notNull(),
});

// ── categories ───────────────────────────────────────────────────────────────
export const categoriesTable = sqliteTable('categories', {
  id:    text('id').primaryKey(),
  name:  text('name').notNull(),
  emoji: text('emoji').notNull(),
  color: text('color').notNull(),
});

// ── transactions ─────────────────────────────────────────────────────────────
export const transactionsTable = sqliteTable('transactions', {
  id:         text('id').primaryKey(),
  accountId:  text('account_id').notNull(),
  name:       text('name').notNull(),
  amount:     real('amount').notNull(),
  date:       text('date').notNull(),        // "YYYY-MM-DD"
  type:       text('type').notNull(),        // 'regular' | 'income' | 'internal_transfer'
  categoryId: text('category_id'),           // nullable
  isExcluded: integer('is_excluded', { mode: 'boolean' }).notNull().default(false),
});

// ── recurrings ────────────────────────────────────────────────────────────────
export const recurringsTable = sqliteTable('recurrings', {
  id:          text('id').primaryKey(),
  name:        text('name').notNull(),
  emoji:       text('emoji').notNull(),
  amount:      real('amount').notNull(),
  frequency:   text('frequency').notNull(),  // RecurringFrequency union
  expectedDay: integer('expected_day').notNull(),
});

// ── holdings ─────────────────────────────────────────────────────────────────
// Computed fields (dayChange, dayChangePercent, allocationPercent, equity) are
// NOT stored — they are derived by the useHoldings hook at query time.
export const holdingsTable = sqliteTable('holdings', {
  id:            text('id').primaryKey(),
  ticker:        text('ticker').notNull(),
  name:          text('name').notNull(),
  type:          text('type').notNull(),     // HoldingType union
  quantity:      real('quantity').notNull(),
  lastPrice:     real('last_price').notNull(),
  previousClose: real('previous_close').notNull(),
});

// ── price_points ──────────────────────────────────────────────────────────────
export const pricePointsTable = sqliteTable('price_points', {
  id:        text('id').primaryKey(),        // `${holdingId}_${date}`
  holdingId: text('holding_id').notNull(),
  date:      text('date').notNull(),         // "YYYY-MM-DD"
  close:     real('close').notNull(),
});
