import { useEffect, useState } from 'react';
import { db } from '../../../db/client';
import { transactionsTable } from '../../../db/schema';
import type { Transaction } from '../../../types';

interface UseTransactionsResult {
  transactions: Transaction[];
  isLoading:    boolean;
  error:        Error | null;
}

export function useTransactions(): UseTransactionsResult {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [error, setError]               = useState<Error | null>(null);

  useEffect(() => {
    try {
      setTransactions(db.select().from(transactionsTable).all() as Transaction[]);
      setIsLoading(false);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setIsLoading(false);
    }
  }, []);

  return { transactions, isLoading, error };
}
