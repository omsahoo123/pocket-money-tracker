/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Undo2, X } from 'lucide-react';
import type { Category, CurrencyCode, Expense, TrackerState } from './types';
import {
  DEFAULT_WEEKLY_BUDGET,
  computeTopCategory,
  createId,
  formatMoney,
  isToday,
  loadTrackerState,
  roundMoney,
  saveTrackerState,
} from './lib/storage';
import { BalanceCard } from './components/BalanceCard';
import { ExpenseForm } from './components/ExpenseForm';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { ExpenseList } from './components/ExpenseList';
import { ResetWeekModal } from './components/ResetWeekModal';

interface ToastState {
  message: string;
  undoSnapshot?: TrackerState;
}

export default function App() {
  const [state, setState] = useState<TrackerState>(() => loadTrackerState());
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveTrackerState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function showToast(message: string, undoSnapshot?: TrackerState) {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, undoSnapshot });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5000);
  }

  function dismissToast() {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }

  const totalSpent = useMemo(
    () => roundMoney(state.expenses.reduce((sum, item) => sum + item.amount, 0)),
    [state.expenses]
  );

  const todayExpenses = useMemo(
    () => state.expenses.filter((item) => isToday(item.createdAt)),
    [state.expenses]
  );

  const todaySpent = useMemo(
    () => roundMoney(todayExpenses.reduce((sum, item) => sum + item.amount, 0)),
    [todayExpenses]
  );

  const topInfo = useMemo(() => computeTopCategory(state.expenses), [state.expenses]);

  function handleAddExpense(amount: number, category: Category, note: string) {
    const newExpense: Expense = {
      id: createId(),
      amount,
      category,
      note,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      expenses: [newExpense, ...prev.expenses],
    }));
    showToast(`Added ${formatMoney(amount, state.currency)} to ${category}`);
  }

  function handleDeleteExpense(id: string) {
    const target = state.expenses.find((e) => e.id === id);
    if (!target) return;
    const previousState = state;
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    showToast(
      `Removed ${formatMoney(target.amount, state.currency)} expense`,
      previousState
    );
  }

  function handleSaveBudget(newBudget: number, newCurrency: CurrencyCode) {
    setState((prev) => ({
      ...prev,
      weeklyBudget: newBudget,
      currency: newCurrency,
    }));
    showToast(`Weekly budget updated to ${formatMoney(newBudget, newCurrency)}`);
  }

  function handleConfirmReset(keepBudget: boolean) {
    const previousState = state;
    setState((prev) => ({
      weeklyBudget: keepBudget ? prev.weeklyBudget : DEFAULT_WEEKLY_BUDGET,
      currency: prev.currency,
      weekStartedAt: new Date().toISOString(),
      expenses: [],
    }));
    setIsResetModalOpen(false);
    showToast('Started a fresh week', previousState.expenses.length > 0 ? previousState : undefined);
  }

  function handleUndo() {
    if (!toast?.undoSnapshot) return;
    setState(toast.undoSnapshot);
    dismissToast();
  }

  const topCategoryHeadline = !topInfo.category
    ? 'None yet'
    : topInfo.isTie
      ? topInfo.tiedCategories.join(' & ')
      : topInfo.category;

  const topCategoryMeta = !topInfo.category
    ? 'Add an expense to see'
    : `${formatMoney(topInfo.amount, state.currency)} · ${topInfo.percentage}% of spend`;

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#141413] flex flex-col">
      <header className="sticky top-0 z-30 h-14 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E4E4DE]">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <span className="text-[17px] font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0">
            Pocket Money
          </span>

          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            className="min-h-[40px] px-3.5 rounded-xl border border-[#D4D4CC] bg-white hover:bg-[#F1F1ED] text-[13px] font-medium text-[#141413] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#5C5C57]" aria-hidden="true" />
            <span>Reset week</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left column: Balance & Expense entry */}
          <div className="lg:col-span-5 space-y-6">
            <BalanceCard
              weeklyBudget={state.weeklyBudget}
              totalSpent={totalSpent}
              currency={state.currency}
              weekStartedAt={state.weekStartedAt}
              onSaveBudget={handleSaveBudget}
            />

            <ExpenseForm
              currency={state.currency}
              onAddExpense={handleAddExpense}
            />
          </div>

          {/* Right column: Key metrics, Today's/Weekly expenses, Breakdown */}
          <div className="lg:col-span-7 space-y-6">
            <section
              aria-label="Weekly summary"
              className="bg-white border border-[#E4E4DE] rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EFEFEA]"
            >
              <div className="p-5 min-w-0">
                <p className="text-[12px] text-[#5C5C57]">Today&apos;s spending</p>
                <p className="mt-1.5 text-[22px] font-semibold tracking-tight font-mono tabular-nums text-[#141413] truncate">
                  {formatMoney(todaySpent, state.currency)}
                </p>
                <p className="mt-1 text-[12px] text-[#787872] tabular-nums">
                  {todayExpenses.length} {todayExpenses.length === 1 ? 'expense' : 'expenses'} today
                </p>
              </div>

              <div className="p-5 min-w-0">
                <p className="text-[12px] text-[#5C5C57]">Top category</p>
                <p
                  className={`mt-1.5 text-[22px] font-semibold tracking-tight truncate ${
                    topInfo.category ? 'text-[#155E4B]' : 'text-[#787872]'
                  }`}
                  title={topCategoryHeadline}
                >
                  {topCategoryHeadline}
                </p>
                <p className="mt-1 text-[12px] text-[#787872] tabular-nums truncate">
                  {topCategoryMeta}
                </p>
              </div>

              <div className="p-5 min-w-0">
                <p className="text-[12px] text-[#5C5C57]">Spent this week</p>
                <p className="mt-1.5 text-[22px] font-semibold tracking-tight font-mono tabular-nums text-[#141413] truncate">
                  {formatMoney(totalSpent, state.currency)}
                </p>
                <p className="mt-1 text-[12px] text-[#787872] tabular-nums">
                  {state.expenses.length} {state.expenses.length === 1 ? 'entry' : 'entries'} total
                </p>
              </div>
            </section>

            <ExpenseList
              expenses={state.expenses}
              currency={state.currency}
              onDeleteExpense={handleDeleteExpense}
            />

            <CategoryBreakdown
              totals={topInfo.totals}
              totalSpent={totalSpent}
              currency={state.currency}
              tiedTopCategories={topInfo.tiedCategories}
            />
          </div>
        </div>
      </main>

      <footer className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center sm:text-left">
        <p className="text-[12px] text-[#787872]">
          Saved automatically on this device in browser localStorage.
        </p>
      </footer>

      <ResetWeekModal
        isOpen={isResetModalOpen}
        expenseCount={state.expenses.length}
        totalSpent={totalSpent}
        weeklyBudget={state.weeklyBudget}
        currency={state.currency}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm bg-[#141413] text-white rounded-xl shadow-lg px-4 py-2.5 flex items-center justify-between gap-3 animate-slide-up"
        >
          <span className="text-[13px] truncate">{toast.message}</span>
          <div className="flex items-center gap-1 shrink-0">
            {toast.undoSnapshot && (
              <button
                type="button"
                onClick={handleUndo}
                className="min-h-[36px] px-2.5 rounded-lg text-[13px] font-medium text-[#A7F3D0] hover:bg-white/10 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Undo</span>
              </button>
            )}
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
