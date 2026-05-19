'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { productService } from '@/services/productService';
import { debounce, formatPrice } from '@/lib/utils';
import type { Product } from '@/types';

const TRENDING = ['Air Jordan 1', 'Yeezy 350', 'New Balance 990', 'Nike Dunk Low', 'Adidas Samba'];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setSuggestions([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (!isOpen) {
          // open handled by parent
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const fetchSuggestions = useCallback(
    debounce(async (q: string) => {
      if (q.length < 2) { setSuggestions([]); setIsLoading(false); return; }
      setIsLoading(true);
      try {
        const res = await productService.getSearchSuggestions(q);
        setSuggestions(res.data?.suggestions || []);
      } catch {
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 300),
    []
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    if (value.length >= 2) setIsLoading(true);
    fetchSuggestions(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      onClose();
    }
  };

  const handleTrending = (term: string) => {
    router.push(`/search?q=${encodeURIComponent(term)}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4"
          >
            <div className="bg-white dark:bg-dark-950 rounded-2xl shadow-luxury border border-gray-100 dark:border-white/10 overflow-hidden">
              {/* Search input */}
              <form onSubmit={handleSubmit} className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-white/5">
                <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={handleChange}
                  placeholder="Search sneakers, brands, styles..."
                  className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 text-base focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => { setQuery(''); setSuggestions([]); }}>
                    <X className="w-4 h-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" />
                  </button>
                )}
                <kbd className="hidden sm:flex items-center gap-1 px-2 py-1 text-xs text-gray-400 border border-gray-200 dark:border-white/10 rounded">
                  ESC
                </kbd>
              </form>

              <div className="p-4 max-h-[60vh] overflow-y-auto">
                {/* Loading */}
                {isLoading && (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex items-center gap-3 p-2">
                        <div className="w-12 h-12 skeleton rounded-lg" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 skeleton rounded w-3/4" />
                          <div className="h-3 skeleton rounded w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Suggestions */}
                {!isLoading && suggestions.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Results</p>
                    {suggestions.map((product) => (
                      <Link
                        key={product._id}
                        href={`/product/${product.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group"
                      >
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-dark-900 flex-shrink-0">
                          {product.images[0] && (
                            <Image
                              src={product.images[0].url}
                              alt={product.title}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{product.title}</p>
                          <p className="text-xs text-gray-400">{product.brand}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {formatPrice(product.salePrice || product.price)}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-brand-500 transition-colors flex-shrink-0" />
                      </Link>
                    ))}

                    {query && (
                      <button
                        onClick={handleSubmit}
                        className="flex items-center gap-2 w-full p-3 mt-2 text-sm text-brand-500 hover:bg-brand-500/5 rounded-xl transition-colors font-medium"
                      >
                        <Search className="w-4 h-4" />
                        View all results for &quot;{query}&quot;
                        <ArrowRight className="w-4 h-4 ml-auto" />
                      </button>
                    )}
                  </div>
                )}

                {/* No results */}
                {!isLoading && query.length >= 2 && suggestions.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-sm text-gray-400">No results for &quot;{query}&quot;</p>
                    <p className="text-xs text-gray-300 dark:text-gray-500 mt-1">Try a different search term</p>
                  </div>
                )}

                {/* Trending */}
                {!query && (
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" /> Trending
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {TRENDING.map((term) => (
                        <button
                          key={term}
                          onClick={() => handleTrending(term)}
                          className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-brand-500 hover:text-white transition-all duration-200"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
