import { useEffect, useState } from 'react';
import { db } from '../../../db/client';
import { holdingsTable, pricePointsTable } from '../../../db/schema';
import type { HoldingDisplay, PricePoint } from '../../../types';

interface UseHoldingsResult {
  holdings:  HoldingDisplay[];
  isLoading: boolean;
  error:     Error | null;
}

export function useHoldings(): UseHoldingsResult {
  const [holdings, setHoldings] = useState<HoldingDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError]         = useState<Error | null>(null);

  useEffect(() => {
    try {
      const rows = db.select().from(holdingsTable).all() as Array<{
        id: string; ticker: string; name: string; type: string;
        quantity: number; lastPrice: number; previousClose: number;
      }>;

      // Fetch ALL price points in a single query, then group by holdingId in JS
      const allPricePointRows = db.select().from(pricePointsTable).all() as Array<{
        id: string; holdingId: string; date: string; close: number;
      }>;

      const pricePointsByHolding = new Map<string, PricePoint[]>();
      for (const pp of allPricePointRows) {
        if (!pricePointsByHolding.has(pp.holdingId)) {
          pricePointsByHolding.set(pp.holdingId, []);
        }
        pricePointsByHolding.get(pp.holdingId)!.push({ date: pp.date, close: pp.close });
      }

      // Total equity across all holdings — needed for allocationPercent
      const totalEquity = rows.reduce((sum, h) => sum + h.quantity * h.lastPrice, 0);

      const holdingDisplays: HoldingDisplay[] = rows.map(h => {
        const equity             = h.quantity * h.lastPrice;
        const dayChange          = (h.lastPrice - h.previousClose) * h.quantity;
        const dayChangePercent   = h.previousClose !== 0
          ? ((h.lastPrice - h.previousClose) / h.previousClose) * 100
          : 0;
        const allocationPercent  = totalEquity > 0 ? (equity / totalEquity) * 100 : 0;

        const priceHistory = (pricePointsByHolding.get(h.id) ?? [])
          .sort((a, b) => a.date.localeCompare(b.date));

        return {
          ...h,
          type: h.type as HoldingDisplay['type'],
          equity,
          dayChange,
          dayChangePercent,
          allocationPercent,
          priceHistory,
        };
      });

      setHoldings(holdingDisplays);
      setIsLoading(false);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setIsLoading(false);
    }
  }, []);

  return { holdings, isLoading, error };
}
