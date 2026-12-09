'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services/productService';
import type { Product } from '@/types';
import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/product/ProductCardSkeleton';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';

export default function WishlistPage() {
  const { items: wishlistIds } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  // Fetch all products and filter by wishlist IDs
  const { data, isLoading } = useQuery({
    queryKey: ['products', 'wishlist', wishlistIds],
    queryFn: async () => {
      if (wishlistIds.length === 0) return { data: [] as Product[] };
      return productService.getProducts({ limit: 100 });
    },
    enabled: wishlistIds.length > 0,
  });

  const allProducts = data?.data || [];
  const wishlistProducts = allProducts.filter((p) => wishlistIds.includes(p._id));

  return (
    <>
      <Navbar />
      <main className="pt-24 lg:pt-32 pb-20 min-h-screen bg-white dark:bg-black">
        <div className="section">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-10">
              <div>
                <p className="text-sm font-semibold text-brand-500 uppercase tracking-wider mb-2">Your Collection</p>
                <h1 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tight">
                  Wishlist
                </h1>
                {wishlistProducts.length > 0 && (
                  <p className="text-gray-500 dark:text-gray-400 mt-2">{wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'} saved</p>
                )}
              </div>
            </div>

            {!isAuthenticated && wishlistIds.length === 0 ? (
              <EmptyState
                title="Sign in to save favorites"
                description="Create an account to save your favorite sneakers and access them anywhere."
                actionLabel="Sign In"
                actionHref="/login"
              />
            ) : wishlistIds.length === 0 ? (
              <EmptyState
                title="Your wishlist is empty"
                description="Tap the heart icon on any sneaker to save it here for later."
                actionLabel="Start Shopping"
                actionHref="/shop"
              />
            ) : isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                {wishlistProducts.map((product, i) => (
                  <ProductCard key={product._id} product={product} index={i} />
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}

function EmptyState({ title, description, actionLabel, actionHref }: {
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-6">
        <Heart className="w-12 h-12 text-gray-300 dark:text-gray-700" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{title}</h2>
      <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">{description}</p>
      <Link href={actionHref} className="btn-primary gap-2">
        {actionLabel} <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
