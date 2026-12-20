import { BookOpen, Bus, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import type { Category } from '../types';

interface CategoryIconProps {
  category: Category;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (category) {
    case 'Food':
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case 'Travel':
      return <Bus className={className} aria-hidden="true" />;
    case 'Books':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'Other':
      return <ShoppingBag className={className} aria-hidden="true" />;
  }
}
