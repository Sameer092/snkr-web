'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown, Grid2X2, LayoutList } from 'lucide-react';
import { productService } from '@/services/productService';
import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/product/ProductCardSkeleton';
import FilterPanel from '@/components/filters/FilterPanel';
import type { ProductFilters, SortOption } from '@/types';
import { cn } from '@/lib/utils';

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: 'Newest', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Most Popular', value: '-soldCount' },
  { label: 'Top Rated', value: '-ratings.average' },
];

// useSearchParams needs a Suspense boundary or the production build fails to prerender /shop.
export default function ShopPage() {
  return (
    <Suspense fallback={null}>
      <ShopContent />
    </Suspense>
  );
}

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const getFiltersFromParams = useCallback((): ProductFilters => ({
    page: parseInt(searchParams.get('page') || '1'),
    limit: 24,
    sort: (searchParams.get('sort') as SortOption) || '-createdAt',
    q: searchParams.get('q') || undefined,
    brand: searchParams.get('brand') || undefined,
    category: searchParams.get('category') || undefined,
    gender: searchParams.get('gender') || undefined,
    minPrice: searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : undefined,
    size: searchParams.get('size') || undefined,
    isFeatured: searchParams.get('isFeatured') === 'true' || undefined,
    isNewArrival: searchParams.get('isNewArrival') === 'true' || undefined,
    isBestSeller: searchParams.get('isBestSeller') === 'true' || undefined,
    isFlashSale: searchParams.get('isFlashSale') === 'true' || undefined,
  }), [searchParams]);

  const filters = getFiltersFromParams();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.getProducts(filters),
    placeholderData: (prev) => prev,
  });

  const products = data?.data || [];
  const pagination = data?.pagination;

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    router.push(`/shop?${params.toString()}`);
  };

  const clearAllFilters = () => {
    const sort = searchParams.get('sort');
    router.push(sort ? `/shop?sort=${sort}` : '/shop');
  };

  const activeFilterCount = ['brand', 'category', 'gender', 'minPrice', 'maxPrice', 'size', 'isFeatured', 'isNewArrival', 'isBestSeller']
    .filter(k => searchParams.get(k)).length;

  const currentSort = SORT_OPTIONS.find(o => o.value === filters.sort) || SORT_OPTIONS[0];

  const getPageTitle = () => {
    if (filters.q) return `Search: "${filters.q}"`;
    if (filters.brand) return filters.brand;
    if (filters.category) return filters.category;
    if (filters.isNewArrival) return 'New Arrivals';
    if (filters.isBestSeller) return 'Best Sellers';
    if (filters.isFeatured) return 'Featured';
    if (filters.isFlashSale) return 'Flash Sale';
    return 'All Sneakers';
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="section py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-end justify-between"
        >
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white">
              {getPageTitle()}
            </h1>
            {pagination && (
              <p className="text-sm text-gray-400 mt-1">
                {pagination.totalProducts?.toLocaleString()} products
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="section">
          <div className="flex items-center gap-3 h-14 overflow-x-auto no-scrollbar">
            {/* Filter toggle */}
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all',
                filterOpen || activeFilterCount > 0
                  ? 'bg-brand-500 text-white'
                  : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
              )}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-white text-brand-500 text-xs font-bold rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Active filters */}
            {filters.brand && (
              <ActiveFilterChip label={filters.brand} onRemove={() => updateFilter('brand', null)} />
            )}
            {filters.category && (
              <ActiveFilterChip label={filters.category} onRemove={() => updateFilter('category', null)} />
            )}
            {filters.gender && (
              <ActiveFilterChip label={filters.gender} onRemove={() => updateFilter('gender', null)} />
            )}

            {activeFilterCount > 1 && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-red-500 hover:text-red-600 whitespace-nowrap font-medium"
              >
                Clear All
              </button>
            )}

            <div className="ml-auto flex items-center gap-2 flex-shrink-0">
              {/* Sort */}
              <div className="relative">
                <button
                  onClick={() => setSortOpen(!sortOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-all whitespace-nowrap"
                >
                  {currentSort.label}
                  <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', sortOpen && 'rotate-180')} />
                </button>

                <AnimatePresence>
                  {sortOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-dark-950 rounded-xl shadow-luxury border border-gray-100 dark:border-white/10 py-1 z-30"
                    >
                      {SORT_OPTIONS.map(opt => (
                        <button
                          key={opt.value}
                          onClick={() => { updateFilter('sort', opt.value); setSortOpen(false); }}
                          className={cn(
                            'w-full text-left px-4 py-2.5 text-sm transition-colors',
                            opt.value === filters.sort
                              ? 'text-brand-500 font-semibold bg-brand-500/5'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* View mode */}
              <div className="hidden sm:flex items-center gap-1 bg-gray-100 dark:bg-white/5 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn('p-1.5 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white' : 'text-gray-400')}
                >
                  <Grid2X2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn('p-1.5 rounded-lg transition-colors', viewMode === 'list' ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white' : 'text-gray-400')}
                >
                  <LayoutList className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter panel + products */}
      <div className="section py-8">
        <div className="flex gap-8">
          {/* Filter sidebar */}
          <AnimatePresence>
            {filterOpen && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 280, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex-shrink-0 overflow-hidden"
              >
                <FilterPanel
                  filters={filters}
                  onUpdate={updateFilter}
                  onClose={() => setFilterOpen(false)}
                />
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Products */}
          <div className="flex-1 min-w-0">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                {[...Array(12)].map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <EmptyState onClear={clearAllFilters} />
            ) : (
              <>
                <div className={cn(
                  'grid gap-4 lg:gap-6',
                  viewMode === 'grid'
                    ? filterOpen ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
                    : 'grid-cols-1'
                )}>
                  {products.map((product, i) => (
                    <ProductCard key={product._id} product={product} index={i} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    {Array.from({ length: Math.min(pagination.totalPages, 7) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          onClick={() => updateFilter('page', String(page))}
                          className={cn(
                            'w-10 h-10 flex items-center justify-center rounded-xl text-sm font-semibold transition-all',
                            page === filters.page
                              ? 'bg-brand-500 text-white'
                              : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'
                          )}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActiveFilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 dark:bg-white text-white dark:text-black text-sm font-medium rounded-xl whitespace-nowrap">
      {label}
      <button onClick={onRemove}>
        <X className="w-3.5 h-3.5" />
      </button>
    </span>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-6xl mb-4">👟</div>
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No products found</h3>
      <p className="text-gray-400 text-sm mb-6">Try adjusting your filters or search terms</p>
      <button onClick={onClear} className="btn-primary text-sm py-2.5">
        Clear Filters
      </button>
    </div>
  );
}
