import React from 'react';
import {
  BookOpen,
  Car,
  Home,
  PhoneCall,
  Receipt,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react';
import type { Category } from '../types/finance';

interface CategoryIconProps {
  category: Category;
  size?: 'sm' | 'md';
}

export const CATEGORY_STYLE: Record<
  Category,
  { bg: string; text: string }
> = {
  Food: { bg: 'bg-emerald-50', text: 'text-[#00B875]' },
  Transport: { bg: 'bg-sky-50', text: 'text-sky-600' },
  Data: { bg: 'bg-indigo-50', text: 'text-indigo-600' },
  Airtime: { bg: 'bg-violet-50', text: 'text-violet-600' },
  Bills: { bg: 'bg-orange-50', text: 'text-orange-600' },
  Academics: { bg: 'bg-amber-50', text: 'text-amber-600' },
  Rent: { bg: 'bg-pink-50', text: 'text-pink-600' },
  Other: { bg: 'bg-slate-100', text: 'text-slate-600' },
};

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 'md',
}) => {
  const style = CATEGORY_STYLE[category] ?? CATEGORY_STYLE.Other;
  const boxSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  const renderIcon = () => {
    switch (category) {
      case 'Food':
        return <Utensils className={iconSize} />;
      case 'Transport':
        return <Car className={iconSize} />;
      case 'Data':
        return <Wifi className={iconSize} />;
      case 'Airtime':
        return <PhoneCall className={iconSize} />;
      case 'Bills':
        return <Zap className={iconSize} />;
      case 'Academics':
        return <BookOpen className={iconSize} />;
      case 'Rent':
        return <Home className={iconSize} />;
      case 'Other':
      default:
        return <Receipt className={iconSize} />;
    }
  };

  return (
    <div
      className={`${boxSize} ${style.bg} ${style.text} rounded-2xl flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      {renderIcon()}
    </div>
  );
};
