import type { Recurring } from '../../types';

// ─── Seed data (sorted by expectedDay ascending) ─────────────────────────────

const SEED: Omit<Recurring, 'isPaid'>[] = [
  { id: 'rec_spotify',  name: 'Spotify',          emoji: '🎵', amount: 9.99,    frequency: 'monthly', expectedDay: 1  },
  { id: 'rec_property', name: 'Property Payment',  emoji: '🏠', amount: 1984.00, frequency: 'monthly', expectedDay: 4  },
  { id: 'rec_car',      name: 'Car Payment',        emoji: '🚗', amount: 355.00,  frequency: 'monthly', expectedDay: 5  },
  { id: 'rec_namecheap',name: 'Namecheap',          emoji: '🌐', amount: 4.00,    frequency: 'monthly', expectedDay: 5  },
  { id: 'rec_rayne',    name: 'Rayne Water',        emoji: '🚰', amount: 38.00,   frequency: 'monthly', expectedDay: 5  },
  { id: 'rec_lemonade', name: 'Lemonade',           emoji: '☂️', amount: 385.30,  frequency: 'monthly', expectedDay: 7  },
  { id: 'rec_audible',  name: 'Audible',            emoji: '📚', amount: 14.95,   frequency: 'monthly', expectedDay: 15 },
  { id: 'rec_hulu',     name: 'Hulu',               emoji: '📺', amount: 11.99,   frequency: 'monthly', expectedDay: 21 },
  { id: 'rec_netflix',  name: 'Netflix',            emoji: '📺', amount: 12.99,   frequency: 'monthly', expectedDay: 28 },
];

// BASE_RECURRINGS is the static seed — isPaid is computed at query time.
export const BASE_RECURRINGS = SEED;
