'use client';

import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProductFilters } from '@/types';

const BRANDS = ['Nike', 'Adidas', 'Jordan', 'New Balance', 'Puma', 'Reebok', 'Converse', 'Vans', 'Asics'];
const CATEGORIES = ['Sneakers', 'Running', 'Basketball', 'Lifestyle', 'Training', 'Skateboarding', 'Limited Edition'];
const GENDERS = ['Men', 'Women', 'Unisex', 'Kids'];
const SIZES = ['4', '5', '6', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12', '13'];
const PRICE_RANGES = [
  { label: 'Under $100', min: 0, max: 100 },
  { label: '$100 – $200', min: 100, max: 200 },
  { label: '$200 – $300', min: 200, max: 300 },
  { label: '$300 – $500', min: 300, max: 500 },
  { label: 'Over $500', min: 500, max: 99999 },
];

interface Props {
  filters: ProductFilters;
  onUpdate: (key: string, value: string | null) => void;
  onClose: () => void;
}

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 dark:border-white/5 py-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 dark:text-white mb-1"
      >
        {title}
        <ChevronDown className={cn('w-4 h-4 text-gray-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

export default function FilterPanel({ filters, onUpdate, onClose }: Props) {
  return (
    <div className="sticky top-32 space-y-0 pr-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide">Filters</h3>
        <button onClick={onClose} className="btn-ghost p-1.5">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Brand */}
      <FilterSection title="Brand">
        <div className="space-y-2">
          {BRANDS.map(brand => (
            <label key={brand} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.brand === brand}
                onChange={e => onUpdate('brand', e.target.checked ? brand : null)}
                className="w-4 h-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
              />
              <span className={cn(
                'text-sm transition-colors',
                filters.brand === brand ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200'
              )}>
                {brand}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Category */}
      <FilterSection title="Category">
        <div className="space-y-2">
          {CATEGORIES.map(cat => (
            <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.category === cat}
                onChange={e => onUpdate('category', e.target.checked ? cat : null)}
                className="w-4 h-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
              />
              <span className={cn('text-sm transition-colors', filters.category === cat ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200')}>
                {cat}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Gender */}
      <FilterSection title="Gender">
        <div className="flex flex-wrap gap-2">
          {GENDERS.map(g => (
            <button
              key={g}
              onClick={() => onUpdate('gender', filters.gender === g ? null : g)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                filters.gender === g
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-black'
                  : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'
              )}
            >
              {g}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Size */}
      <FilterSection title="Size (US)">
        <div className="grid grid-cols-4 gap-1.5">
          {SIZES.map(size => (
            <button
              key={size}
              onClick={() => onUpdate('size', filters.size === size ? null : size)}
              className={cn(
                'py-2 rounded-lg text-xs font-semibold transition-all border',
                filters.size === size
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-black border-transparent'
                  : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-gray-400 dark:hover:border-white/30'
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price Range">
        <div className="space-y-2">
          {PRICE_RANGES.map(range => {
            const isSelected = filters.minPrice === range.min && filters.maxPrice === range.max;
            return (
              <button
                key={range.label}
                onClick={() => {
                  if (isSelected) {
                    onUpdate('minPrice', null);
                    onUpdate('maxPrice', null);
                  } else {
                    onUpdate('minPrice', String(range.min));
                    onUpdate('maxPrice', String(range.max));
                  }
                }}
                className={cn(
                  'w-full text-left px-3 py-2 rounded-lg text-sm transition-all',
                  isSelected
                    ? 'bg-brand-500/10 text-brand-500 font-semibold'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                )}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </FilterSection>
    </div>
  );
}
