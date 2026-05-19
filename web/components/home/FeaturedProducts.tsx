'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { productService } from '@/services/productService';
import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/product/ProductCardSkeleton';

export default function FeaturedProducts() {
  const { data, isLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: productService.getFeatured,
  });

  const products = data?.data?.products || [];

  return (
    <section className="section py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex items-end justify-between mb-10"
      >
        <div>
          <p className="text-sm font-semibold text-brand-500 uppercase tracking-wider mb-2">Curated Selection</p>
          <h2 className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
            Featured Drops
          </h2>
        </div>
        <Link
          href="/shop?isFeatured=true"
          className="hidden sm:flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-brand-500 dark:hover:text-brand-500 transition-colors group"
        >
          View All
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
        {isLoading
          ? [...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)
          : products.slice(0, 8).map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))
        }
      </div>

      <div className="sm:hidden text-center mt-8">
        <Link href="/shop?isFeatured=true" className="btn-secondary text-sm">
          View All Featured
        </Link>
      </div>
    </section>
  );
}
