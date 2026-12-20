import { CATEGORIES, CURRENCIES, type Category, type CurrencyCode, type Expense, type TrackerState } from '../types';

const STORAGE_KEY = 'pocket_money_tracker_v1';
export const DEFAULT_WEEKLY_BUDGET = 150;

export function createDefaultState(): TrackerState {
  return {
    weeklyBudget: DEFAULT_WEEKLY_BUDGET,
    currency: 'USD',
    weekStartedAt: new Date().toISOString(),
    expenses: [],
  };
}

function isValidCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value);
}

function isValidCurrency(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CURRENCIES, value);
}

export function loadTrackerState(): TrackerState {
  if (typeof window === 'undefined') {
    return createDefaultState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultState();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createDefaultState();
    }
    const data = parsed as Record<string, unknown>;
    const weeklyBudget =
      typeof data.weeklyBudget === 'number' && Number.isFinite(data.weeklyBudget) && data.weeklyBudget >= 0
        ? Math.round(data.weeklyBudget * 100) / 100
        : DEFAULT_WEEKLY_BUDGET;
    const currency: CurrencyCode = isValidCurrency(data.currency) ? data.currency : 'USD';
    const weekStartedAt =
      typeof data.weekStartedAt === 'string' && !Number.isNaN(Date.parse(data.weekStartedAt))
        ? data.weekStartedAt
        : new Date().toISOString();

    const expenses: Expense[] = Array.isArray(data.expenses)
      ? data.expenses
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => ({
            id: typeof item.id === 'string' ? item.id : createId(),
            amount:
              typeof item.amount === 'number' && Number.isFinite(item.amount) && item.amount > 0
                ? Math.round(item.amount * 100) / 100
                : 0,
            category: isValidCategory(item.category) ? item.category : 'Other',
            note: typeof item.note === 'string' ? item.note : '',
            createdAt:
              typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt))
                ? item.createdAt
                : new Date().toISOString(),
          }))
          .filter((e) => e.amount > 0)
      : [];

    return { weeklyBudget, currency, weekStartedAt, expenses };
  } catch {
    return createDefaultState();
  }
}

export function saveTrackerState(state: TrackerState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const symbol = CURRENCIES[currency].symbol;
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return isNegative ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function getLocalDayKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isToday(iso: string): boolean {
  return getLocalDayKey(iso) === getLocalDayKey(new Date());
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatExpenseTimestamp(iso: string): string {
  if (isToday(iso)) {
    return `Today · ${formatTime(iso)}`;
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (getLocalDayKey(iso) === getLocalDayKey(yesterday)) {
    return `Yesterday · ${formatTime(iso)}`;
  }
  return `${new Date(iso).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })} · ${formatTime(iso)}`;
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function computeTopCategory(expenses: Expense[]): {
  category: Category | null;
  amount: number;
  percentage: number;
  isTie: boolean;
  tiedCategories: Category[];
  totals: Record<Category, number>;
} {
  const totals: Record<Category, number> = {
    Food: 0,
    Travel: 0,
    Books: 0,
    Other: 0,
  };

  let grandTotal = 0;
  for (const exp of expenses) {
    totals[exp.category] = roundMoney(totals[exp.category] + exp.amount);
    grandTotal = roundMoney(grandTotal + exp.amount);
  }

  if (grandTotal <= 0) {
    return {
      category: null,
      amount: 0,
      percentage: 0,
      isTie: false,
      tiedCategories: [],
      totals,
    };
  }

  let maxVal = 0;
  for (const cat of CATEGORIES) {
    if (totals[cat] > maxVal) {
      maxVal = totals[cat];
    }
  }

  const tiedCategories = CATEGORIES.filter((cat) => Math.abs(totals[cat] - maxVal) < 0.001);
  return {
    category: tiedCategories[0] ?? null,
    amount: maxVal,
    percentage: Math.round((maxVal / grandTotal) * 100),
    isTie: tiedCategories.length > 1,
    tiedCategories,
    totals,
  };
}
