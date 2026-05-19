'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Package, ChevronRight, ShoppingBag, ArrowRight } from 'lucide-react';
import { orderService } from '@/services/orderService';
import { useAuthStore } from '@/store/authStore';
import { formatPrice, formatDate, ORDER_STATUS_COLORS, cn } from '@/lib/utils';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.push('/login');
  }, [isAuthenticated, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['orders', 'my'],
    queryFn: () => orderService.getMyOrders(),
    enabled: isAuthenticated,
  });

  const orders = data?.data?.orders || [];

  return (
    <>
      <Navbar />
      <main className="pt-24 lg:pt-32 pb-20 min-h-screen bg-white dark:bg-black">
        <div className="section max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-10">
              <p className="text-sm font-semibold text-brand-500 uppercase tracking-wider mb-2">Order History</p>
              <h1 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tight">
                My Orders
              </h1>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="card p-6 skeleton h-32" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-6">
                  <ShoppingBag className="w-12 h-12 text-gray-300 dark:text-gray-700" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No orders yet</h2>
                <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
                  When you place an order, it will appear here.
                </p>
                <Link href="/shop" className="btn-primary gap-2">
                  Start Shopping <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order: {
                  _id: string;
                  orderNumber: string;
                  orderStatus: string;
                  totalPrice: number;
                  createdAt: string;
                  items: Array<{ product: { title: string; images: { url: string }[]; brand: string }; quantity: number }>;
                }, i: number) => (
                  <motion.div
                    key={order._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      href={`/orders/${order._id}`}
                      className="card p-6 flex items-center gap-6 hover:shadow-card-hover transition-all group"
                    >
                      {/* Item images */}
                      <div className="flex -space-x-3">
                        {order.items.slice(0, 3).map((item, idx) => (
                          <div key={idx} className="relative w-14 h-14 rounded-xl overflow-hidden bg-gray-50 dark:bg-dark-900 border-2 border-white dark:border-black">
                            {item.product.images[0] && (
                              <Image
                                src={item.product.images[0].url}
                                alt={item.product.title}
                                fill
                                className="object-cover"
                                sizes="56px"
                              />
                            )}
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <div className="relative w-14 h-14 rounded-xl bg-gray-100 dark:bg-white/5 border-2 border-white dark:border-black flex items-center justify-center">
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">+{order.items.length - 3}</span>
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <p className="text-sm font-mono text-gray-500 dark:text-gray-400">#{order.orderNumber}</p>
                          <span className={cn(
                            'badge text-xs',
                            ORDER_STATUS_COLORS[order.orderStatus as keyof typeof ORDER_STATUS_COLORS] || 'bg-gray-100 text-gray-700'
                          )}>
                            {order.orderStatus.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <p className="text-base font-bold text-gray-900 dark:text-white">
                          {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · {formatPrice(order.totalPrice)}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <ChevronRight className="w-5 h-5 text-gray-300 dark:text-gray-700 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
                    </Link>
                  </motion.div>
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
