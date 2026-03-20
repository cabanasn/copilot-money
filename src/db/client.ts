import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';

// Open (or create) the database file. Synchronous — available immediately.
const expo = SQLite.openDatabaseSync('copilot.db');

// Create all tables. Each statement is idempotent.
expo.execSync(`
  CREATE TABLE IF NOT EXISTS meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);
expo.execSync(`
  CREATE TABLE IF NOT EXISTS accounts (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    institution  TEXT NOT NULL,
    type         TEXT NOT NULL,
    mask         TEXT NOT NULL,
    balance      REAL NOT NULL,
    credit_limit REAL,
    color        TEXT NOT NULL
  );
`);
expo.execSync(`
  CREATE TABLE IF NOT EXISTS balance_snapshots (
    id         TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    date       TEXT NOT NULL,
    balance    REAL NOT NULL
  );
`);
expo.execSync(`
  CREATE TABLE IF NOT EXISTS categories (
    id    TEXT PRIMARY KEY,
    name  TEXT NOT NULL,
    emoji TEXT NOT NULL,
    color TEXT NOT NULL
  );
`);
expo.execSync(`
  CREATE TABLE IF NOT EXISTS transactions (
    id          TEXT PRIMARY KEY,
    account_id  TEXT NOT NULL,
    name        TEXT NOT NULL,
    amount      REAL NOT NULL,
    date        TEXT NOT NULL,
    type        TEXT NOT NULL,
    category_id TEXT,
    is_excluded INTEGER NOT NULL DEFAULT 0
  );
`);
expo.execSync(`
  CREATE TABLE IF NOT EXISTS recurrings (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    emoji        TEXT NOT NULL,
    amount       REAL NOT NULL,
    frequency    TEXT NOT NULL,
    expected_day INTEGER NOT NULL
  );
`);
expo.execSync(`
  CREATE TABLE IF NOT EXISTS holdings (
    id             TEXT PRIMARY KEY,
    ticker         TEXT NOT NULL,
    name           TEXT NOT NULL,
    type           TEXT NOT NULL,
    quantity       REAL NOT NULL,
    last_price     REAL NOT NULL,
    previous_close REAL NOT NULL
  );
`);
expo.execSync(`
  CREATE TABLE IF NOT EXISTS price_points (
    id         TEXT PRIMARY KEY,
    holding_id TEXT NOT NULL,
    date       TEXT NOT NULL,
    close      REAL NOT NULL
  );
`);

export const db = drizzle(expo, { schema });
