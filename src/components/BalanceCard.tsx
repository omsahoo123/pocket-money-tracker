import { useState, useEffect, useRef, type FormEvent } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { CURRENCIES, type CurrencyCode } from '../types';
import { formatMoney, formatShortDate, roundMoney } from '../lib/storage';

interface BalanceCardProps {
  weeklyBudget: number;
  totalSpent: number;
  currency: CurrencyCode;
  weekStartedAt: string;
  onSaveBudget: (newBudget: number, newCurrency: CurrencyCode) => void;
}

export function BalanceCard({
  weeklyBudget,
  totalSpent,
  currency,
  weekStartedAt,
  onSaveBudget,
}: BalanceCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(weeklyBudget));
  const [currencyDraft, setCurrencyDraft] = useState<CurrencyCode>(currency);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) {
      setBudgetDraft(String(weeklyBudget));
      setCurrencyDraft(currency);
      setError('');
    }
  }, [weeklyBudget, currency, isEditing]);

  const remaining = roundMoney(weeklyBudget - totalSpent);
  const isOverBudget = remaining < 0;
  const percentUsed =
    weeklyBudget > 0 ? Math.min(100, Math.round((totalSpent / weeklyBudget) * 100)) : totalSpent > 0 ? 100 : 0;
  const isLow = !isOverBudget && weeklyBudget > 0 && remaining / weeklyBudget <= 0.25;

  const statusText = isOverBudget
    ? 'Over budget'
    : isLow
      ? 'Low balance'
      : 'On track';

  const statusColor = isOverBudget
    ? 'text-[#B91C1C]'
    : isLow
      ? 'text-[#B45309]'
      : 'text-[#155E4B]';

  const barColor = isOverBudget
    ? 'bg-[#B91C1C]'
    : isLow
      ? 'bg-[#B45309]'
      : 'bg-[#155E4B]';

  function handleOpenEdit() {
    setBudgetDraft(weeklyBudget > 0 ? String(weeklyBudget) : '');
    setCurrencyDraft(currency);
    setError('');
    setIsEditing(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = budgetDraft.replace(/[^0-9.]/g, '');
    const parsed = Number.parseFloat(cleaned);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1_000_000) {
      setError('Enter a valid weekly budget (0 or more).');
      return;
    }
    onSaveBudget(roundMoney(parsed), currencyDraft);
    setIsEditing(false);
  }

  return (
    <section
      aria-label="Remaining weekly balance"
      className="bg-white border border-[#E4E4DE] rounded-2xl p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] text-[#5C5C57]">
            <span>Remaining this week</span>
            <span aria-hidden="true">·</span>
            <span>Since {formatShortDate(weekStartedAt)}</span>
          </div>
          <p
            className={`mt-2 text-[clamp(2rem,4.5vw,2.75rem)] leading-[1.08] font-semibold tracking-tight font-mono tabular-nums break-words ${
              isOverBudget ? 'text-[#B91C1C]' : 'text-[#141413]'
            }`}
          >
            {formatMoney(remaining, currency)}
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleOpenEdit}
            aria-label="Edit weekly budget"
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5C5C57] hover:text-[#141413] hover:bg-[#F1F1ED] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B]"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit budget</span>
          </button>
        )}
      </div>

      {!isEditing ? (
        <div className="mt-6">
          <div className="flex items-center justify-between gap-2 text-[13px] mb-2">
            <span className={`font-medium ${statusColor}`}>
              {statusText}
              <span aria-hidden="true" className="text-[#787872] font-normal mx-1.5">·</span>
              <span className="text-[#5C5C57] font-normal tabular-nums">{percentUsed}% used</span>
            </span>
            <span className="text-[#5C5C57] tabular-nums whitespace-nowrap">
              {formatMoney(totalSpent, currency)} of {formatMoney(weeklyBudget, currency)}
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={percentUsed}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${percentUsed}% of weekly budget used`}
            className="h-2.5 w-full rounded-full bg-[#F1F1ED] overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-[width,background-color] duration-200 ${barColor}`}
              style={{ width: `${percentUsed}%` }}
            />
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 pt-5 border-t border-[#E4E4DE] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_120px] gap-3">
            <div>
              <label
                htmlFor="weekly-budget-input"
                className="block text-[13px] font-medium text-[#5C5C57] mb-1.5"
              >
                Weekly allowance
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5C57] font-mono text-sm"
                >
                  {CURRENCIES[currencyDraft].symbol}
                </span>
                <input
                  ref={inputRef}
                  id="weekly-budget-input"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  value={budgetDraft}
                  onChange={(e) => {
                    setBudgetDraft(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="150.00"
                  className="w-full min-h-[44px] pl-8 pr-3 rounded-xl border border-[#D4D4CC] bg-white text-[#141413] font-mono tabular-nums text-[15px] focus:outline-none focus:border-[#155E4B] focus:ring-2 focus:ring-[#155E4B]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="currency-select"
                className="block text-[13px] font-medium text-[#5C5C57] mb-1.5"
              >
                Currency
              </label>
              <select
                id="currency-select"
                value={currencyDraft}
                onChange={(e) => setCurrencyDraft(e.target.value as CurrencyCode)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D4D4CC] bg-white text-[#141413] text-[14px] focus:outline-none focus:border-[#155E4B] focus:ring-2 focus:ring-[#155E4B]/15 cursor-pointer"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCIES[code].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-[13px] text-[#B91C1C]">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="min-h-[44px] px-4 inline-flex items-center gap-1.5 rounded-xl text-[14px] font-medium text-[#5C5C57] hover:text-[#141413] hover:bg-[#F1F1ED] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 inline-flex items-center gap-1.5 rounded-xl bg-[#155E4B] hover:bg-[#0F4739] text-white text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B]"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Save budget</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
