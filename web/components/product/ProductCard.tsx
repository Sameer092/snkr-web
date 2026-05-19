'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useAuthStore } from '@/store/authStore';
import { formatPrice, cn } from '@/lib/utils';
import type { Product } from '@/types';
import { useRouter } from 'next/navigation';

interface Props {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: Props) {
  const router = useRouter();
  const [hoveredImageIndex, setHoveredImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const openCart = useCartStore(s => s.openCart);
  const addItem = useCartStore(s => s.addItem);
  const { isWishlisted, toggleItem } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  const wishlisted = isWishlisted(product._id);
  const primaryImage = product.images.find(i => i.isPrimary) || product.images[0];
  const secondaryImage = product.images[1];

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) { router.push('/login'); return; }
    await toggleItem(product._id);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Add first available size
    const availableVariant = product.variants.find(v => v.stock > 0);
    if (availableVariant) {
      addItem(product, availableVariant.size);
    } else {
      router.push(`/product/${product.slug}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/product/${product.slug}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-50 dark:bg-dark-900 mb-3">
          {/* Primary image */}
          {primaryImage && (
            <Image
              src={isHovered && secondaryImage ? secondaryImage.url : primaryImage.url}
              alt={product.title}
              fill
              className="object-cover transition-all duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.isNewArrival && (
              <span className="badge bg-white dark:bg-black text-gray-900 dark:text-white text-[10px] shadow-sm">
                NEW
              </span>
            )}
            {product.discountPercent > 0 && (
              <span className="badge bg-brand-500 text-white text-[10px]">
                -{product.discountPercent}%
              </span>
            )}
            {product.isFlashSale && (
              <span className="badge bg-yellow-400 text-black text-[10px] font-bold">
                FLASH
              </span>
            )}
            {!product.isAvailable && (
              <span className="badge bg-gray-900/80 text-white text-[10px]">
                SOLD OUT
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200',
              'bg-white dark:bg-black/80 shadow-md',
              wishlisted ? 'text-brand-500' : 'text-gray-400 opacity-0 group-hover:opacity-100'
            )}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={cn('w-4 h-4 transition-all', wishlisted && 'fill-brand-500')} />
          </button>

          {/* Quick add overlay */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent"
          >
            <button
              onClick={handleQuickAdd}
              disabled={!product.isAvailable}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200',
                product.isAvailable
                  ? 'bg-white text-gray-900 hover:bg-brand-500 hover:text-white'
                  : 'bg-gray-200/50 text-gray-400 cursor-not-allowed'
              )}
            >
              <ShoppingBag className="w-4 h-4" />
              {product.isAvailable ? 'Quick Add' : 'Sold Out'}
            </button>
          </motion.div>
        </div>

        {/* Product Info */}
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{product.brand}</p>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 mt-0.5 group-hover:text-brand-500 transition-colors">
                {product.title}
              </h3>
            </div>
          </div>

          {/* Rating */}
          {product.ratings.count > 0 && (
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {product.ratings.average.toFixed(1)} ({product.ratings.count})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            {product.salePrice ? (
              <>
                <span className="text-sm font-bold text-brand-500">{formatPrice(product.salePrice)}</span>
                <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="text-sm font-bold text-gray-900 dark:text-white">{formatPrice(product.price)}</span>
            )}
          </div>

          {/* Color swatches */}
          {product.colors && product.colors.length > 1 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 4).map((color, i) => (
                <div
                  key={i}
                  className="w-4 h-4 rounded-full border border-gray-200 dark:border-white/10"
                  style={{ backgroundColor: color }}
                />
              ))}
              {product.colors.length > 4 && (
                <span className="text-xs text-gray-400">+{product.colors.length - 4}</span>
              )}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
