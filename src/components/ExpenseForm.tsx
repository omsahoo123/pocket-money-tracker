import { useState, useRef, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { CATEGORIES, CATEGORY_META, CURRENCIES, type Category, type CurrencyCode } from '../types';
import { roundMoney } from '../lib/storage';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseFormProps {
  currency: CurrencyCode;
  onAddExpense: (amount: number, category: Category, note: string) => void;
}

const QUICK_AMOUNTS: Record<CurrencyCode, readonly number[]> = {
  USD: [5, 10, 20],
  EUR: [5, 10, 20],
  GBP: [5, 10, 20],
  INR: [50, 100, 200],
};

export function ExpenseForm({ currency, onAddExpense }: ExpenseFormProps) {
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const amountRef = useRef<HTMLInputElement>(null);

  const symbol = CURRENCIES[currency].symbol;
  const quickSteps = QUICK_AMOUNTS[currency];

  function handleQuickAdd(step: number) {
    const current = Number.parseFloat(amountInput);
    const next = Number.isFinite(current) && current > 0 ? current + step : step;
    setAmountInput(Number.isInteger(next) ? String(next) : next.toFixed(2));
    if (error) setError('');
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = amountInput.replace(/[^0-9.]/g, '');
    const parsed = Number.parseFloat(cleaned);

    if (!cleaned || !Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter an amount greater than 0.');
      amountRef.current?.focus();
      return;
    }

    if (parsed > 1_000_000) {
      setError('Amount is too large.');
      amountRef.current?.focus();
      return;
    }

    onAddExpense(roundMoney(parsed), category, note.trim());
    setAmountInput('');
    setNote('');
    setError('');
    amountRef.current?.focus();
  }

  return (
    <section
      aria-label="Add expense"
      className="bg-white border border-[#E4E4DE] rounded-2xl p-6"
    >
      <h2 className="text-[18px] font-semibold tracking-tight text-[#141413]">
        Add expense
      </h2>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="expense-amount"
              className="text-[13px] font-medium text-[#5C5C57]"
            >
              Amount
            </label>
            <div className="flex items-center gap-1" aria-label="Quick amount buttons">
              {quickSteps.map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => handleQuickAdd(step)}
                  className="min-h-[36px] min-w-[44px] px-2.5 rounded-lg text-[12px] font-mono tabular-nums font-medium text-[#5C5C57] hover:text-[#141413] bg-[#F1F1ED] hover:bg-[#E4E4DE] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B]"
                >
                  +{symbol}{step}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[22px] font-mono text-[#787872]"
            >
              {symbol}
            </span>
            <input
              ref={amountRef}
              id="expense-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                if (error) setError('');
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'expense-amount-error' : undefined}
              className={`w-full h-[56px] pl-11 pr-4 rounded-xl border bg-white text-[24px] font-mono tabular-nums font-medium text-[#141413] placeholder:text-[#B5B5AD] focus:outline-none focus:ring-2 transition-colors ${
                error
                  ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/15'
                  : 'border-[#D4D4CC] focus:border-[#155E4B] focus:ring-[#155E4B]/15'
              }`}
            />
          </div>

          {error && (
            <p id="expense-amount-error" role="alert" className="mt-1.5 text-[13px] text-[#B91C1C]">
              {error}
            </p>
          )}
        </div>

        <fieldset>
          <legend className="text-[13px] font-medium text-[#5C5C57] mb-2">
            Category
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              const meta = CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[48px] px-3.5 rounded-xl border text-[14px] font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B] ${
                    isSelected
                      ? 'bg-[#141413] border-[#141413] text-white'
                      : 'bg-white border-[#E4E4DE] text-[#141413] hover:bg-[#F7F7F5] hover:border-[#D4D4CC]'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors"
                    style={{
                      backgroundColor: isSelected ? 'rgba(255,255,255,0.14)' : meta.tint,
                      color: isSelected ? '#FFFFFF' : meta.color,
                    }}
                  >
                    <CategoryIcon category={cat} className="w-4 h-4" />
                  </span>
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="expense-note"
            className="block text-[13px] font-medium text-[#5C5C57] mb-1.5"
          >
            Note <span className="font-normal text-[#787872]">(optional)</span>
          </label>
          <input
            id="expense-note"
            type="text"
            maxLength={60}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Coffee, bus ticket, notebook..."
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D4D4CC] bg-white text-[14px] text-[#141413] placeholder:text-[#9C9C94] focus:outline-none focus:border-[#155E4B] focus:ring-2 focus:ring-[#155E4B]/15"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] px-5 rounded-xl bg-[#155E4B] hover:bg-[#0F4739] active:scale-[0.99] text-white text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155E4B]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add expense</span>
        </button>
      </form>
    </section>
  );
}
