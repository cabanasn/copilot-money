export type HoldingType = 'equity' | 'etf' | 'crypto' | 'mutual_fund' | 'fixed_income';

export interface PricePoint {
  date: string;   // ISO date "2026-03-19"
  close: number;
}

export interface Holding {
  id: string;
  ticker: string;
  name: string;
  type: HoldingType;
  quantity: number;
  lastPrice: number;
  previousClose: number;
  equity: number;           // quantity × lastPrice (pre-computed)
  priceHistory: PricePoint[];
}

export interface HoldingDisplay extends Holding {
  dayChange: number;        // lastPrice - previousClose
  dayChangePercent: number; // (dayChange / previousClose) * 100
  allocationPercent: number;// equity / totalPortfolioEquity * 100
}
