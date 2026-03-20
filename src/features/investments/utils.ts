import type { HoldingDisplay, HoldingType, PricePoint } from '../../types';

export type SortMode = 'lastPrice' | 'equity' | 'dayChangePct' | 'name';
export type SortDir = 'asc' | 'desc';
export type Timeframe = '1W' | '1M' | '3M' | '6M' | '1Y';

export const TIMEFRAMES: Timeframe[] = ['1W', '1M', '3M', '6M', '1Y'];

export const DEFAULT_DIRS: Record<SortMode, SortDir> = {
  lastPrice: 'desc',
  equity: 'desc',
  dayChangePct: 'desc',
  name: 'asc',
};

// ─── Formatting ───────────────────────────────────────────────────────────────

export function formatPrice(n: number): string {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDayChangeAbs(n: number): string {
  const sign = n >= 0 ? '+' : '-';
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${sign}$${abs}`;
}

export function formatDayChangePct(n: number): string {
  // toFixed is correct here — percentages don't need thousands separators
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}%`;
}

export function formatQuantity(n: number): string {
  // Up to 6 decimal places, trim trailing zeros
  const formatted = n.toFixed(6).replace(/\.?0+$/, '');
  // Singular if the trimmed string is exactly "1" (handles 1.000000 → "1")
  const label = formatted === '1' ? 'share' : 'shares';
  return `${formatted} ${label}`;
}

export function formatAllocation(n: number): string {
  return `${n.toFixed(2)}%`;
}

export function holdingTypeLabel(type: HoldingType): string {
  const LABELS: Record<HoldingType, string> = {
    equity: 'Equity',
    etf: 'ETF',
    crypto: 'Crypto',
    mutual_fund: 'Mutual Fund',
    fixed_income: 'Fixed Income',
  };
  return LABELS[type];
}

// ─── Sorting ──────────────────────────────────────────────────────────────────

export function sortHoldings(
  holdings: HoldingDisplay[],
  mode: SortMode,
  dir: SortDir,
): HoldingDisplay[] {
  return [...holdings].sort((a, b) => {
    let valA: number | string;
    let valB: number | string;
    switch (mode) {
      case 'lastPrice':    valA = a.lastPrice;        valB = b.lastPrice;        break;
      case 'equity':       valA = a.equity;           valB = b.equity;           break;
      case 'dayChangePct': valA = a.dayChangePercent; valB = b.dayChangePercent; break;
      case 'name':         valA = a.name;             valB = b.name;             break;
    }
    if (valA < valB) return dir === 'asc' ? -1 : 1;
    if (valA > valB) return dir === 'asc' ? 1 : -1;
    return 0;
  });
}

// ─── Timeframe filtering ──────────────────────────────────────────────────────

const TIMEFRAME_DAYS: Record<Timeframe, number> = {
  '1W': 7,
  '1M': 30,
  '3M': 90,
  '6M': 180,
  '1Y': Infinity,
};

export function filterByTimeframe(priceHistory: PricePoint[], timeframe: Timeframe): PricePoint[] {
  const days = TIMEFRAME_DAYS[timeframe];
  if (!isFinite(days)) return priceHistory;
  return priceHistory.slice(-days);
}
