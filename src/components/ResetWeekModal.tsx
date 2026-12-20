import { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { CurrencyCode } from '../types';
import { formatMoney } from '../lib/storage';

interface ResetWeekModalProps {
  isOpen: boolean;
  expenseCount: number;
  totalSpent: number;
  weeklyBudget: number;
  currency: CurrencyCode;
  onCancel: () => void;
  onConfirm: (keepBudget: boolean) => void;
}

export function ResetWeekModal({
  isOpen,
  expenseCount,
  totalSpent,
  weeklyBudget,
  currency,
  onCancel,
  onConfirm,
}: ResetWeekModalProps) {
  const [keepBudget, setKeepBudget] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    setKeepBudget(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-week-title"
    >
      <div
        className="fixed inset-0 bg-black/40 animate-fade-in"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E4DE] p-6 pb-8 sm:pb-6 shadow-xl animate-slide-up">
        <div
          aria-hidden="true"
          className="sm:hidden w-10 h-1 bg-[#D4D4CC] rounded-full mx-auto mb-4"
        />

        <div className="flex items-start justify-between gap-4">
          <h2
            id="reset-week-title"
            className="text-[19px] font-semibold tracking-tight text-[#141413]"
          >
            Reset this week?
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="-mt-1 -mr-1 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#5C5C57] hover:text-[#141413] hover:bg-[#F1F1ED] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-[14px] leading-relaxed text-[#5C5C57]">
          {expenseCount === 0
            ? 'This starts a fresh weekly cycle from today.'
            : `This will clear ${expenseCount} ${expenseCount === 1 ? 'expense' : 'expenses'} totaling ${formatMoney(totalSpent, currency)} and start a fresh week from today.`}
        </p>

        <label className="mt-5 flex items-center gap-3 min-h-[44px] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={keepBudget}
            onChange={(e) => setKeepBudget(e.target.checked)}
            className="w-4 h-4 rounded accent-[#155E4B] cursor-pointer"
          />
          <span className="text-[14px] text-[#141413]">
            Keep weekly budget of <span className="font-mono tabular-nums font-medium">{formatMoney(weeklyBudget, currency)}</span>
          </span>
        </label>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-xl border border-[#D4D4CC] bg-white hover:bg-[#F7F7F5] text-[#141413] text-[14px] font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(keepBudget)}
            className="min-h-[44px] px-5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset week</span>
          </button>
        </div>
      </div>
    </div>
  );
}
