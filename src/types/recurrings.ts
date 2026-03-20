export type RecurringFrequency = 'weekly' | 'biweekly' | 'monthly' | 'yearly';

export interface Recurring {
  id: string;
  name: string;
  emoji: string;
  amount: number;
  frequency: RecurringFrequency;
  expectedDay: number;
  isPaid: boolean;
}
