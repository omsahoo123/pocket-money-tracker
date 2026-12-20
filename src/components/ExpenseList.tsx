import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { CATEGORIES, CATEGORY_META, type Category, type CurrencyCode, type Expense } from '../types';
import { formatExpenseTimestamp, formatMoney, isToday } from '../lib/storage';
import { CategoryIcon } from './CategoryIcon';

type ViewScope = 'today' | 'week';

interface ExpenseListProps {
  expenses: Expense[];
  currency: CurrencyCode;
  onDeleteExpense: (id: string) => void;
}

export function ExpenseList({ expenses, currency, onDeleteExpense }: ExpenseListProps) {
  const [scope, setScope] = useState<ViewScope>('today');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');

  const todayExpenses = expenses.filter((e) => isToday(e.createdAt));
  const scopedExpenses = scope === 'today' ? todayExpenses : expenses;
  const visibleExpenses =
    categoryFilter === 'All'
      ? scopedExpenses
      : scopedExpenses.filter((e) => e.category === categoryFilter);

  const visibleTotal = visibleExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <section
      aria-label="Expenses"
      className="bg-white border border-[#E4E4DE] rounded-2xl p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight text-[#141413]">
            {scope === 'today' ? "Today's expenses" : 'This week'}
          </h2>
          <p className="text-[13px] text-[#5C5C57] mt-0.5 tabular-nums">
            {visibleExpenses.length === 0
              ? 'No entries'
              : `${visibleExpenses.length} ${visibleExpenses.length === 1 ? 'entry' : 'entries'} · ${formatMoney(visibleTotal, currency)}`}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Expense timeframe"
          className="inline-flex items-center p-1 bg-[#F1F1ED] rounded-xl self-start sm:self-auto"
        >
          <button
            role="tab"
            type="button"
            aria-selected={scope === 'today'}
            onClick={() => setScope('today')}
            className={`min-h-[38px] px-3.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B] ${
              scope === 'today'
                ? 'bg-white text-[#141413] shadow-xs'
                : 'text-[#5C5C57] hover:text-[#141413]'
            }`}
          >
            Today ({todayExpenses.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={scope === 'week'}
            onClick={() => setScope('week')}
            className={`min-h-[38px] px-3.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B] ${
              scope === 'week'
                ? 'bg-white text-[#141413] shadow-xs'
                : 'text-[#5C5C57] hover:text-[#141413]'
            }`}
          >
            This week ({expenses.length})
          </button>
        </div>
      </div>

      {scopedExpenses.length > 0 && (
        <div
          aria-label="Filter expenses by category"
          className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const isActive = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isActive}
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[36px] px-3 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B] ${
                  isActive
                    ? 'bg-[#141413] text-white'
                    : 'text-[#5C5C57] hover:text-[#141413] hover:bg-[#F1F1ED]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {visibleExpenses.length === 0 ? (
        <div className="mt-6 py-10 text-center border-t border-[#E4E4DE]">
          <p className="text-[15px] font-medium text-[#141413]">
            {categoryFilter !== 'All'
              ? `No ${categoryFilter.toLowerCase()} expenses ${scope === 'today' ? 'today' : 'this week'}.`
              : scope === 'today'
                ? 'No expenses logged today.'
                : 'No expenses logged this week.'}
          </p>
          <p className="mt-1 text-[13px] text-[#5C5C57]">
            {categoryFilter !== 'All'
              ? 'Try clearing the category filter to view all entries.'
              : 'Enter an amount and choose a category to start tracking.'}
          </p>
          {categoryFilter !== 'All' && (
            <button
              type="button"
              onClick={() => setCategoryFilter('All')}
              className="mt-4 min-h-[40px] px-4 rounded-xl bg-[#F1F1ED] hover:bg-[#E4E4DE] text-[13px] font-medium text-[#141413] transition-colors cursor-pointer"
            >
              Show all categories
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-[#EFEFEA] border-t border-[#E4E4DE]">
          {visibleExpenses.map((expense) => {
            const meta = CATEGORY_META[expense.category];
            const displayTitle = expense.note || meta.label;
            return (
              <li
                key={expense.id}
                className="flex items-center justify-between gap-3 py-3.5 min-h-[60px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: meta.tint, color: meta.color }}
                  >
                    <CategoryIcon category={expense.category} className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[#141413] truncate">
                      {displayTitle}
                    </p>
                    <p className="text-[12px] text-[#5C5C57] truncate">
                      {expense.note ? (
                        <>
                          <span>{meta.label}</span>
                          <span aria-hidden="true"> · </span>
                        </>
                      ) : null}
                      <span>{formatExpenseTimestamp(expense.createdAt)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[14px] font-mono font-medium tabular-nums text-[#141413] pr-1">
                    -{formatMoney(expense.amount, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(expense.id)}
                    aria-label={`Delete ${displayTitle} expense of ${formatMoney(expense.amount, currency)}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#787872] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
