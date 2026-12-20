export type Category = 'Food' | 'Travel' | 'Books' | 'Other';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  note: string;
  createdAt: string; // ISO string
}

export interface TrackerState {
  weeklyBudget: number;
  currency: CurrencyCode;
  weekStartedAt: string; // ISO string
  expenses: Expense[];
}

export const CATEGORIES: readonly Category[] = ['Food', 'Travel', 'Books', 'Other'] as const;

export const CATEGORY_META: Record<
  Category,
  { label: string; color: string; tint: string }
> = {
  Food: { label: 'Food', color: '#C26D2D', tint: '#FBF2EB' },
  Travel: { label: 'Travel', color: '#2B6291', tint: '#EDF4FA' },
  Books: { label: 'Books', color: '#155E4B', tint: '#E8F1EE' },
  Other: { label: 'Other', color: '#63635D', tint: '#F1F1ED' },
};

export const CURRENCIES: Record<CurrencyCode, { code: CurrencyCode; symbol: string; label: string }> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)' },
};
