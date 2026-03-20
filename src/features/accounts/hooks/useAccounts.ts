import { useEffect, useState } from 'react';
import { db } from '../../../db/client';
import { accountsTable, balanceSnapshotsTable } from '../../../db/schema';
import type { Account, BalanceSnapshot } from '../../../types';

interface UseAccountsResult {
  accounts:       Account[];
  balanceHistory: BalanceSnapshot[];
  isLoading:      boolean;
  error:          Error | null;
}

export function useAccounts(): UseAccountsResult {
  const [accounts, setAccounts]             = useState<Account[]>([]);
  const [balanceHistory, setBalanceHistory] = useState<BalanceSnapshot[]>([]);
  const [isLoading, setIsLoading]           = useState(true);
  const [error, setError]                   = useState<Error | null>(null);

  useEffect(() => {
    try {
      // Query accounts
      const rawAccounts = db.select().from(accountsTable).all() as Account[];

      // Query all balance snapshot rows and reconstruct BalanceSnapshot[]
      const rows = db.select().from(balanceSnapshotsTable).all() as Array<{
        id: string; accountId: string; date: string; balance: number;
      }>;

      const byDate = new Map<string, Record<string, number>>();
      for (const row of rows) {
        if (!byDate.has(row.date)) byDate.set(row.date, {});
        byDate.get(row.date)![row.accountId] = row.balance;
      }
      const history: BalanceSnapshot[] = [...byDate.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, balancesByAccountId]) => ({ date, balancesByAccountId }));

      setAccounts(rawAccounts);
      setBalanceHistory(history);
      setIsLoading(false);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setIsLoading(false);
    }
  }, []);

  return { accounts, balanceHistory, isLoading, error };
}
