'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight, Truck } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal, coupon } = useCartStore();

  const sub = subtotal();
  const discount = coupon?.discountAmount || 0;
  const shipping = sub >= 150 ? 0 : 9.99;
  const tax = (sub - discount) * 0.08;
  const total = sub - discount + shipping + tax;

  return (
    <>
      <Navbar />
      <main className="pt-24 lg:pt-32 pb-20 min-h-screen bg-white dark:bg-black">
        <div className="section">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-10">
              Shopping Cart
            </h1>

            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-6">
                  <ShoppingBag className="w-12 h-12 text-gray-300 dark:text-gray-700" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-8">Add some sneakers to get started.</p>
                <Link href="/shop" className="btn-primary gap-2">
                  Continue Shopping <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid lg:grid-cols-[1fr_400px] gap-8">
                {/* Items */}
                <div className="space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={`${item.productId}-${item.size}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="card p-4 flex gap-4"
                    >
                      <div className="relative w-24 h-24 lg:w-32 lg:h-32 rounded-xl overflow-hidden bg-gray-50 dark:bg-dark-900 flex-shrink-0">
                        {item.product.images[0] && (
                          <Image
                            src={item.product.images[0].url}
                            alt={item.product.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 96px, 128px"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400 uppercase tracking-wider">{item.product.brand}</p>
                        <Link
                          href={`/product/${item.product.slug}`}
                          className="text-sm lg:text-base font-bold text-gray-900 dark:text-white hover:text-brand-500 transition-colors line-clamp-2"
                        >
                          {item.product.title}
                        </Link>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Size {item.size}</p>

                        <div className="flex items-end justify-between mt-3">
                          <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 rounded-lg p-1">
                            <button
                              onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center rounded text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-sm font-semibold text-gray-900 dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center rounded text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-3">
                            <p className="text-base lg:text-lg font-bold text-gray-900 dark:text-white">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                            <button
                              onClick={() => removeItem(item.productId, item.size)}
                              className="text-gray-400 hover:text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Summary */}
                <aside className="lg:sticky lg:top-24 self-start space-y-4">
                  <div className="card p-6 space-y-4">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Order Summary</h2>

                    <div className="space-y-2 text-sm">
                      {coupon && (
                        <div className="flex items-center justify-between">
                          <span className="text-green-500 font-medium">Coupon ({coupon.code})</span>
                          <span className="text-green-500 font-semibold">-{formatPrice(discount)}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                        <span>Subtotal</span>
                        <span>{formatPrice(sub)}</span>
                      </div>
                      <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                        <span>Shipping</span>
                        <span>{shipping === 0 ? <span className="text-green-500">Free</span> : formatPrice(shipping)}</span>
                      </div>
                      <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                        <span>Tax (8%)</span>
                        <span>{formatPrice(tax)}</span>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 dark:border-white/5 pt-4">
                      <div className="flex items-center justify-between font-bold text-gray-900 dark:text-white">
                        <span>Total</span>
                        <span className="text-2xl">{formatPrice(total)}</span>
                      </div>
                    </div>

                    {sub < 150 && (
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-white/5 rounded-lg p-3">
                        <Truck className="w-4 h-4" />
                        Add {formatPrice(150 - sub)} more for free shipping
                      </div>
                    )}

                    <Link href="/checkout" className="btn-primary w-full justify-center gap-2 py-3.5">
                      Checkout · {formatPrice(total)}
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/shop"
                      className="block text-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                    >
                      Continue Shopping
                    </Link>
                  </div>

                  <div className="card p-4 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                      <Truck className="w-4 h-4 text-brand-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">Free shipping over $150</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Plus easy returns within 30 days</p>
                    </div>
                  </div>
                </aside>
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
