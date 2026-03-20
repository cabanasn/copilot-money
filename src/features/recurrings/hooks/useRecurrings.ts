import { useEffect, useState } from 'react';
import { db } from '../../../db/client';
import { recurringsTable } from '../../../db/schema';

// Matches the Recurring type from recurrings/data.ts, plus isPaid
interface RecurringWithStatus {
  id:          string;
  name:        string;
  emoji:       string;
  amount:      number;
  frequency:   string;
  expectedDay: number;
  isPaid:      boolean;
}

interface UseRecurringsResult {
  recurrings: RecurringWithStatus[];
  isLoading:  boolean;
  error:      Error | null;
}

function computeIsPaid(expectedDay: number, now: Date = new Date()): boolean {
  return now.getDate() >= expectedDay;
}

export function useRecurrings(): UseRecurringsResult {
  const [recurrings, setRecurrings] = useState<RecurringWithStatus[]>([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [error, setError]           = useState<Error | null>(null);

  useEffect(() => {
    try {
      const rows = db.select().from(recurringsTable).all() as Array<{
        id: string; name: string; emoji: string; amount: number;
        frequency: string; expectedDay: number;
      }>;

      const now = new Date();
      setRecurrings(rows.map(r => ({ ...r, isPaid: computeIsPaid(r.expectedDay, now) })));
      setIsLoading(false);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setIsLoading(false);
    }
  }, []);

  return { recurrings, isLoading, error };
}
