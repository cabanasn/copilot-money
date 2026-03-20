import type { HoldingType, PricePoint, Holding, HoldingDisplay } from '../../types';

// ─── Price history generator ──────────────────────────────────────────────────

const VOLATILITY: Record<HoldingType, number> = {
  crypto: 0.04,
  equity: 0.02,
  etf: 0.01,
  mutual_fund: 0.008,
  fixed_income: 0.005,
};

function generatePriceHistory(
  lastPrice: number,
  days = 180,
  volatility = 0.02,
): PricePoint[] {
  const today = new Date();
  let price = lastPrice;
  const prices: number[] = [price];

  for (let i = 1; i < days; i++) {  // i < days: produces exactly `days` total points
    const change = price * volatility * (Math.random() - 0.52);
    price = Math.max(price - change, lastPrice * 0.5);
    prices.unshift(price);
  }

  const scale = lastPrice / prices[prices.length - 1];

  return prices.map((p, i) => {
    const date = new Date(today);
    date.setDate(date.getDate() - (prices.length - 1 - i));
    return {
      date: date.toISOString().split('T')[0],
      close: Math.round(p * scale * 100) / 100,
    };
  });
}

// ─── Seed data ────────────────────────────────────────────────────────────────

interface SeedHolding {
  id: string;
  ticker: string;
  name: string;
  type: HoldingType;
  quantity: number;
  lastPrice: number;
  previousClose: number;
}

const SEED: SeedHolding[] = [
  { id: 'h_btc',  ticker: 'BTC',  name: 'Bitcoin',                             type: 'crypto',      quantity: 0.25, lastPrice: 18000, previousClose: 18350   },
  { id: 'h_msft', ticker: 'MSFT', name: 'Microsoft',                           type: 'equity',      quantity: 0.95, lastPrice: 200,   previousClose: 197.50  },
  { id: 'h_tsla', ticker: 'TSLA', name: 'Tesla',                               type: 'equity',      quantity: 0.72, lastPrice: 180,   previousClose: 175     },
  { id: 'h_vbr',  ticker: 'VBR',  name: 'Vanguard Small-Cap Value ETF',        type: 'etf',         quantity: 1.10, lastPrice: 162,   previousClose: 160.80  },
  { id: 'h_dis',  ticker: 'DIS',  name: 'Disney',                              type: 'equity',      quantity: 1.50, lastPrice: 150,   previousClose: 148.20  },
  { id: 'h_aapl', ticker: 'AAPL', name: 'Apple',                               type: 'equity',      quantity: 0.65, lastPrice: 120,   previousClose: 118.50  },
  { id: 'h_mub',  ticker: 'MUB',  name: 'iShares National Muni Bond ETF',      type: 'etf',         quantity: 1.00, lastPrice: 100,   previousClose: 99.80   },
  { id: 'h_amzn', ticker: 'AMZN', name: 'Amazon',                              type: 'equity',      quantity: 0.45, lastPrice: 80,    previousClose: 78.90   },
  { id: 'h_vea',  ticker: 'VEA',  name: 'Vanguard FTSE Developed Markets ETF', type: 'etf',         quantity: 0.70, lastPrice: 30,    previousClose: 29.85   },
];

function buildHoldings(seeds: SeedHolding[]): Holding[] {
  return seeds.map(s => ({
    ...s,
    equity: s.quantity * s.lastPrice,
    priceHistory: generatePriceHistory(s.lastPrice, 180, VOLATILITY[s.type]),
  }));
}

function computeHoldings(holdings: Holding[]): HoldingDisplay[] {
  const totalPortfolioEquity = holdings.reduce((sum, h) => sum + h.equity, 0);
  return holdings.map(h => ({
    ...h,
    dayChange: h.lastPrice - h.previousClose,
    dayChangePercent: ((h.lastPrice - h.previousClose) / h.previousClose) * 100,
    allocationPercent: totalPortfolioEquity > 0 ? (h.equity / totalPortfolioEquity) * 100 : 0,
  }));
}

// ─── Module-level constant — computed once at import time ─────────────────────
// generatePriceHistory uses Math.random() — must NOT be called during render.

export const HOLDINGS: HoldingDisplay[] = computeHoldings(buildHoldings(SEED));
