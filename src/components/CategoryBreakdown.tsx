import { CATEGORIES, CATEGORY_META, type Category, type CurrencyCode } from '../types';
import { formatMoney } from '../lib/storage';
import { CategoryIcon } from './CategoryIcon';

interface CategoryBreakdownProps {
  totals: Record<Category, number>;
  totalSpent: number;
  currency: CurrencyCode;
  tiedTopCategories: Category[];
}

export function CategoryBreakdown({
  totals,
  totalSpent,
  currency,
  tiedTopCategories,
}: CategoryBreakdownProps) {
  const sortedCategories = [...CATEGORIES].sort((a, b) => totals[b] - totals[a]);
  const hasSpending = totalSpent > 0;

  return (
    <section
      aria-label="Spending by category"
      className="bg-white border border-[#E4E4DE] rounded-2xl p-6"
    >
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <h2 className="text-[18px] font-semibold tracking-tight text-[#141413]">
          Spending by category
        </h2>
        <span className="text-[13px] text-[#5C5C57] tabular-nums whitespace-nowrap">
          {hasSpending ? `${formatMoney(totalSpent, currency)} total` : 'No spending yet'}
        </span>
      </div>

      <ul className="space-y-4">
        {sortedCategories.map((cat) => {
          const amount = totals[cat];
          const meta = CATEGORY_META[cat];
          const percentage = hasSpending ? Math.round((amount / totalSpent) * 100) : 0;
          const isTop = hasSpending && amount > 0 && tiedTopCategories.includes(cat);

          return (
            <li key={cat}>
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: meta.tint, color: meta.color }}
                  >
                    <CategoryIcon category={cat} className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[14px] font-medium text-[#141413] truncate">
                    {meta.label}
                  </span>
                  {isTop && (
                    <span className="text-[12px] text-[#155E4B] font-medium whitespace-nowrap shrink-0">
                      · {tiedTopCategories.length > 1 ? 'Tied top' : 'Top category'}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
                  <span className="text-[14px] font-mono font-medium text-[#141413]">
                    {formatMoney(amount, currency)}
                  </span>
                  <span className="text-[12px] text-[#787872] w-9 text-right">
                    {percentage}%
                  </span>
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-[#F1F1ED] overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-200"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: meta.color,
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
