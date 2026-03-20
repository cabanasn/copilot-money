import { eq } from 'drizzle-orm';
import { db } from './client';
import {
  metaTable,
  accountsTable,
  balanceSnapshotsTable,
  categoriesTable,
  transactionsTable,
  recurringsTable,
  holdingsTable,
  pricePointsTable,
} from './schema';
import { ACCOUNTS, BALANCE_HISTORY } from './seed/accounts';
import { CATEGORIES, TRANSACTIONS } from './seed/categories';
import { HOLDINGS } from './seed/investments';
import { BASE_RECURRINGS } from './seed/recurrings';

export async function seedIfNeeded(): Promise<void> {
  // 1. Check if already seeded
  const existing = db
    .select()
    .from(metaTable)
    .where(eq(metaTable.key, 'seeded'))
    .get();

  if (existing?.value === '1') {
    return;
  }

  // 2. Insert accounts
  db.insert(accountsTable)
    .values(
      ACCOUNTS.map(a => ({
        id: a.id,
        name: a.name,
        institution: a.institution,
        type: a.type,
        mask: a.mask,
        balance: a.balance,
        creditLimit: a.creditLimit,
        color: a.color,
      })),
    )
    .onConflictDoNothing()
    .run();

  // 3. Insert balance snapshots — flatten BalanceSnapshot[] to one row per account per day
  const snapshotRows = BALANCE_HISTORY.flatMap(snapshot =>
    Object.entries(snapshot.balancesByAccountId).map(([accountId, balance]) => ({
      id: `${accountId}_${snapshot.date}`,
      accountId,
      date: snapshot.date,
      balance,
    })),
  );

  if (snapshotRows.length > 0) {
    db.insert(balanceSnapshotsTable)
      .values(snapshotRows)
      .onConflictDoNothing()
      .run();
  }

  // 4. Insert categories
  db.insert(categoriesTable)
    .values(
      CATEGORIES.map(c => ({
        id: c.id,
        name: c.name,
        emoji: c.emoji,
        color: c.color,
      })),
    )
    .onConflictDoNothing()
    .run();

  // 5. Insert transactions
  db.insert(transactionsTable)
    .values(
      TRANSACTIONS.map(t => ({
        id: t.id,
        accountId: t.accountId,
        name: t.name,
        amount: t.amount,
        date: t.date,
        type: t.type,
        categoryId: t.categoryId,
        isExcluded: t.isExcluded,
      })),
    )
    .onConflictDoNothing()
    .run();

  // 6. Insert recurrings (BASE_RECURRINGS is Omit<Recurring, 'isPaid'>[] — no isPaid field)
  db.insert(recurringsTable)
    .values(
      BASE_RECURRINGS.map(r => ({
        id: r.id,
        name: r.name,
        emoji: r.emoji,
        amount: r.amount,
        frequency: r.frequency,
        expectedDay: r.expectedDay,
      })),
    )
    .onConflictDoNothing()
    .run();

  // 7. Insert holdings (base fields only — computed fields are derived at query time)
  db.insert(holdingsTable)
    .values(
      HOLDINGS.map(h => ({
        id: h.id,
        ticker: h.ticker,
        name: h.name,
        type: h.type,
        quantity: h.quantity,
        lastPrice: h.lastPrice,
        previousClose: h.previousClose,
      })),
    )
    .onConflictDoNothing()
    .run();

  // 8. Insert price points for each holding
  const pricePointRows = HOLDINGS.flatMap(h =>
    h.priceHistory.map(pp => ({
      id: `${h.id}_${pp.date}`,
      holdingId: h.id,
      date: pp.date,
      close: pp.close,
    })),
  );

  if (pricePointRows.length > 0) {
    db.insert(pricePointsTable)
      .values(pricePointRows)
      .onConflictDoNothing()
      .run();
  }

  // 9. Mark as seeded
  db.insert(metaTable)
    .values({ key: 'seeded', value: '1' })
    .onConflictDoNothing()
    .run();
}
