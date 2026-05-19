'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  Heart, ShoppingBag, Share2, Star, Check, ChevronRight, Minus, Plus,
  Package, Shield, RotateCcw, Truck, ChevronLeft
} from 'lucide-react';
import { productService } from '@/services/productService';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useAuthStore } from '@/store/authStore';
import { formatPrice, cn } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import ProductCardSkeleton from '@/components/product/ProductCardSkeleton';
import ReviewSection from '@/components/product/ReviewSection';
import toast from 'react-hot-toast';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'reviews' | 'shipping'>('details');

  const addItem = useCartStore(s => s.addItem);
  const openCart = useCartStore(s => s.openCart);
  const { isWishlisted, toggleItem } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productService.getProduct(slug),
    enabled: !!slug,
  });

  const { data: relatedData } = useQuery({
    queryKey: ['products', 'related', slug],
    queryFn: () => productService.getRelated(slug),
    enabled: !!slug,
  });

  const product = data?.data?.product;
  const related = relatedData?.data?.products || [];
  const wishlisted = product ? isWishlisted(product._id) : false;

  const selectedVariant = product?.variants.find(v => v.size === selectedSize);
  const maxQuantity = selectedVariant?.stock || 0;

  if (isLoading) return <ProductDetailSkeleton />;
  if (!product) return <div className="section py-20 text-center text-gray-400">Product not found</div>;

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }
    addItem(product, selectedSize, quantity);
    openCart();
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { router.push('/login'); return; }
    await toggleItem(product._id);
  };

  const handleShare = async () => {
    try {
      await navigator.share({ title: product.title, url: window.location.href });
    } catch {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="section pt-6 pb-0">
        <nav className="flex items-center gap-2 text-sm text-gray-400">
          <Link href="/" className="hover:text-gray-600 dark:hover:text-gray-200">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/shop" className="hover:text-gray-600 dark:hover:text-gray-200">Shop</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href={`/shop?brand=${product.brand}`} className="hover:text-gray-600 dark:hover:text-gray-200">{product.brand}</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-600 dark:text-gray-300 truncate max-w-xs">{product.title}</span>
        </nav>
      </div>

      {/* Product detail */}
      <div className="section py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main image */}
            <motion.div
              key={activeImage}
              initial={{ opacity: 0.8, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              className="relative aspect-square rounded-3xl overflow-hidden bg-gray-50 dark:bg-dark-900"
            >
              {product.images[activeImage] && (
                <Image
                  src={product.images[activeImage].url}
                  alt={product.images[activeImage].alt || product.title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              )}

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.isNewArrival && (
                  <span className="badge bg-white dark:bg-black text-gray-900 dark:text-white shadow-sm text-xs">NEW</span>
                )}
                {product.discountPercent > 0 && (
                  <span className="badge bg-brand-500 text-white text-xs">-{product.discountPercent}%</span>
                )}
              </div>

              {/* Nav arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImage(i => Math.max(0, i - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 dark:bg-black/80 rounded-full flex items-center justify-center shadow-sm hover:bg-white dark:hover:bg-black transition-colors"
                    disabled={activeImage === 0}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveImage(i => Math.min(product.images.length - 1, i + 1))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 dark:bg-black/80 rounded-full flex items-center justify-center shadow-sm hover:bg-white dark:hover:bg-black transition-colors"
                    disabled={activeImage === product.images.length - 1}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </motion.div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={cn(
                      'relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden transition-all',
                      i === activeImage
                        ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-white dark:ring-offset-black'
                        : 'opacity-60 hover:opacity-100'
                    )}
                  >
                    <Image src={img.url} alt={img.alt || ''} fill className="object-cover" sizes="80px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="lg:sticky lg:top-24 h-fit space-y-6">
            {/* Brand + title */}
            <div>
              <Link href={`/shop?brand=${product.brand}`} className="text-sm font-semibold text-brand-500 hover:text-brand-600 tracking-wide uppercase">
                {product.brand}
              </Link>
              <h1 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white mt-1 tracking-tight">
                {product.title}
              </h1>

              {/* Rating */}
              {product.ratings.count > 0 && (
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={cn('w-4 h-4', i < Math.round(product.ratings.average) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 dark:text-gray-700')}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500">{product.ratings.average.toFixed(1)}</span>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className="text-sm text-gray-400 hover:text-brand-500 underline underline-offset-2"
                  >
                    {product.ratings.count} reviews
                  </button>
                </div>
              )}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              {product.salePrice ? (
                <>
                  <span className="text-3xl font-black text-brand-500">{formatPrice(product.salePrice)}</span>
                  <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>
                  <span className="badge bg-brand-500/10 text-brand-500 text-sm font-bold">
                    Save {formatPrice(product.price - product.salePrice)}
                  </span>
                </>
              ) : (
                <span className="text-3xl font-black text-gray-900 dark:text-white">{formatPrice(product.price)}</span>
              )}
            </div>

            {/* Colors */}
            {product.colorway && (
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Colorway: <span className="font-normal text-gray-500">{product.colorway}</span>
                </p>
              </div>
            )}

            {/* Size selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Select Size {selectedSize && <span className="font-normal text-brand-500">· US {selectedSize}</span>}
                </p>
                <button
                  onClick={() => setShowSizeGuide(!showSizeGuide)}
                  className="text-xs text-brand-500 underline underline-offset-2"
                >
                  Size Guide
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {product.variants.map(variant => {
                  const outOfStock = variant.stock === 0;
                  const isSelected = selectedSize === variant.size;
                  return (
                    <button
                      key={variant.size}
                      disabled={outOfStock}
                      onClick={() => { setSelectedSize(variant.size); setQuantity(1); }}
                      className={cn(
                        'relative py-3 rounded-xl text-sm font-semibold transition-all border',
                        outOfStock
                          ? 'border-gray-100 dark:border-white/5 text-gray-300 dark:text-gray-600 cursor-not-allowed line-through'
                          : isSelected
                          ? 'border-gray-900 dark:border-white bg-gray-900 dark:bg-white text-white dark:text-black'
                          : 'border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-gray-400 dark:hover:border-white/30'
                      )}
                    >
                      {variant.size}
                      {!outOfStock && variant.stock <= 3 && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-400 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedVariant && selectedVariant.stock <= 5 && (
                <p className="text-xs text-orange-500 mt-2 font-medium">
                  Only {selectedVariant.stock} left in your size!
                </p>
              )}
            </div>

            {/* Quantity */}
            {selectedSize && (
              <div className="flex items-center gap-4">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Quantity</p>
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 rounded-xl p-1">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-bold text-gray-900 dark:text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(maxQuantity, q + 1))}
                    disabled={quantity >= maxQuantity}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-30 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={!product.isAvailable}
                className="flex-1 btn-primary gap-2 py-4 text-base"
              >
                <ShoppingBag className="w-5 h-5" />
                {product.isAvailable ? 'Add to Cart' : 'Sold Out'}
              </button>
              <button
                onClick={handleWishlist}
                className={cn(
                  'w-14 h-14 flex items-center justify-center rounded-xl border-2 transition-all',
                  wishlisted
                    ? 'bg-brand-500 border-brand-500 text-white'
                    : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-brand-500 hover:text-brand-500'
                )}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={cn('w-5 h-5', wishlisted && 'fill-white')} />
              </button>
              <button
                onClick={handleShare}
                className="w-14 h-14 flex items-center justify-center rounded-xl border-2 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-gray-400 dark:hover:border-white/30 transition-all"
                aria-label="Share"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Shield, text: '100% Authentic' },
                { icon: Truck, text: 'Free shipping $150+' },
                { icon: RotateCcw, text: '30-day returns' },
                { icon: Package, text: 'Secure packaging' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 p-3 rounded-xl bg-gray-50 dark:bg-white/[0.03]">
                  <Icon className="w-4 h-4 text-brand-500 flex-shrink-0" />
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{text}</span>
                </div>
              ))}
            </div>

            {/* Style code */}
            {product.styleCode && (
              <p className="text-xs text-gray-400">Style: {product.styleCode}</p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-16">
          <div className="flex gap-1 border-b border-gray-100 dark:border-white/5 mb-8">
            {(['details', 'reviews', 'shipping'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-6 py-3 text-sm font-semibold capitalize border-b-2 -mb-px transition-colors',
                  activeTab === tab
                    ? 'border-brand-500 text-brand-500'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                )}
              >
                {tab} {tab === 'reviews' && product.ratings.count > 0 && `(${product.ratings.count})`}
              </button>
            ))}
          </div>

          {activeTab === 'details' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid md:grid-cols-2 gap-12"
            >
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-3">Description</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">{product.description}</p>
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Brand', value: product.brand },
                  { label: 'Category', value: product.category },
                  { label: 'Gender', value: product.gender },
                  product.material && { label: 'Material', value: product.material },
                  product.colorway && { label: 'Colorway', value: product.colorway },
                ].filter(Boolean).map(item => item && (
                  <div key={item.label} className="flex items-start justify-between py-3 border-b border-gray-100 dark:border-white/5">
                    <span className="text-sm text-gray-400">{item.label}</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white text-right max-w-[60%]">{item.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <ReviewSection productId={product._id} />
          )}

          {activeTab === 'shipping' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl space-y-6"
            >
              {[
                { title: 'Standard Shipping', desc: '5-7 business days · $9.99 (Free on orders over $150)', icon: Truck },
                { title: 'Express Shipping', desc: '2-3 business days · $19.99', icon: Package },
                { title: 'Returns & Exchanges', desc: 'Free returns within 30 days. Item must be unworn and in original packaging.', icon: RotateCcw },
                { title: 'Authentication', desc: 'Every pair is verified authentic by our expert team before shipping.', icon: Shield },
              ].map(({ title, desc, icon: Icon }) => (
                <div key={title} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-brand-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-6">
              {related.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="section py-12 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <div className="aspect-square skeleton rounded-3xl mb-4" />
          <div className="flex gap-3">
            {[...Array(4)].map((_, i) => <div key={i} className="w-20 h-20 skeleton rounded-xl" />)}
          </div>
        </div>
        <div className="space-y-6">
          <div className="h-4 skeleton rounded w-1/4" />
          <div className="h-8 skeleton rounded w-3/4" />
          <div className="h-8 skeleton rounded w-1/4" />
          <div className="grid grid-cols-5 gap-2">
            {[...Array(10)].map((_, i) => <div key={i} className="h-12 skeleton rounded-xl" />)}
          </div>
          <div className="h-14 skeleton rounded-xl" />
        </div>
      </div>
    </div>
  );
}
