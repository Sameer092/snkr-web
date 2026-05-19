'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';

export default function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity, subtotal, coupon } = useCartStore();

  const discount = coupon?.discountAmount || 0;
  const shipping = subtotal() >= 150 ? 0 : 9.99;
  const tax = (subtotal() - discount) * 0.08;
  const total = subtotal() - discount + shipping + tax;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white dark:bg-dark-950 shadow-luxury flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-500" />
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Your Cart
                  {items.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-gray-400">({items.length} items)</span>
                  )}
                </h2>
              </div>
              <button onClick={closeCart} className="btn-ghost p-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center">
                  <ShoppingBag className="w-10 h-10 text-gray-300 dark:text-gray-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Your cart is empty</p>
                  <p className="text-sm text-gray-400 mt-1">Add items to start shopping</p>
                </div>
                <button onClick={closeCart} className="btn-primary">
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={`${item.productId}-${item.size}`}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex gap-4"
                      >
                        {/* Image */}
                        <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-50 dark:bg-dark-900 flex-shrink-0">
                          {item.product.images[0] && (
                            <Image
                              src={item.product.images[0].url}
                              alt={item.product.title}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/product/${item.product.slug}`}
                            onClick={closeCart}
                            className="text-sm font-semibold text-gray-900 dark:text-white hover:text-brand-500 line-clamp-2 transition-colors"
                          >
                            {item.product.title}
                          </Link>
                          <p className="text-xs text-gray-400 mt-0.5">{item.product.brand} · Size {item.size}</p>

                          <div className="flex items-center justify-between mt-3">
                            {/* Quantity */}
                            <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 rounded-lg p-1">
                              <button
                                onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                                className="w-6 h-6 flex items-center justify-center rounded text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-6 text-center text-sm font-semibold text-gray-900 dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                                className="w-6 h-6 flex items-center justify-center rounded text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="flex items-center gap-3">
                              <p className="text-sm font-bold text-gray-900 dark:text-white">
                                {formatPrice(item.price * item.quantity)}
                              </p>
                              <button
                                onClick={() => removeItem(item.productId, item.size)}
                                className="text-gray-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Summary */}
                <div className="px-6 py-5 border-t border-gray-100 dark:border-white/5 space-y-3">
                  {coupon && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-green-500 font-medium">Coupon ({coupon.code})</span>
                      <span className="text-green-500 font-semibold">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal())}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? <span className="text-green-500">Free</span> : formatPrice(shipping)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>Tax (8%)</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                  <div className="flex items-center justify-between font-bold text-gray-900 dark:text-white pt-3 border-t border-gray-100 dark:border-white/5">
                    <span>Total</span>
                    <span className="text-lg">{formatPrice(total)}</span>
                  </div>

                  {subtotal() < 150 && (
                    <p className="text-xs text-gray-400 text-center">
                      Add {formatPrice(150 - subtotal())} more for free shipping
                    </p>
                  )}

                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="btn-primary w-full justify-center gap-2 mt-2"
                  >
                    Checkout · {formatPrice(total)}
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="block text-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors py-1"
                  >
                    View Cart
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
