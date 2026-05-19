'use client';

import { useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Package, Truck, CheckCircle, Clock, XCircle, ArrowLeft } from 'lucide-react';
import { orderService } from '@/services/orderService';
import { formatPrice, formatDate, ORDER_STATUS_COLORS, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get('success') === 'true';

  useEffect(() => {
    if (isSuccess) toast.success('Order placed successfully! 🎉');
  }, [isSuccess]);

  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderService.getOrder(id),
    enabled: !!id,
  });

  const order = data?.order;

  if (isLoading) return (
    <div className="section py-16 animate-pulse space-y-4">
      <div className="h-8 skeleton rounded w-1/3" />
      <div className="h-48 skeleton rounded-2xl" />
      <div className="h-32 skeleton rounded-2xl" />
    </div>
  );

  if (!order) return (
    <div className="section py-20 text-center text-gray-400">
      <p>Order not found</p>
      <Link href="/orders" className="text-brand-500 mt-2 block">View all orders</Link>
    </div>
  );

  const currentStepIndex = STATUS_STEPS.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';

  return (
    <div className="section py-8 max-w-4xl">
      {/* Header */}
      <Link href="/orders" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      {isSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-500/10 border border-green-500/20 rounded-2xl p-5 mb-6 flex items-center gap-4"
        >
          <CheckCircle className="w-8 h-8 text-green-500 flex-shrink-0" />
          <div>
            <p className="font-bold text-green-500">Order Confirmed!</p>
            <p className="text-sm text-gray-400 mt-0.5">Thank you for your purchase. You&apos;ll receive a confirmation email shortly.</p>
          </div>
        </motion.div>
      )}

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Order #{order.orderNumber}</h1>
          <p className="text-gray-400 text-sm mt-1">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <span className={cn('badge text-sm capitalize px-3 py-1.5', ORDER_STATUS_COLORS[order.orderStatus])}>
          {order.orderStatus.replace(/_/g, ' ')}
        </span>
      </div>

      {/* Progress */}
      {!isCancelled && (
        <div className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl p-6 mb-5">
          <div className="flex items-center justify-between">
            {STATUS_STEPS.slice(0, 5).map((status, i) => {
              const isCompleted = currentStepIndex > i;
              const isCurrent = currentStepIndex === i;
              return (
                <div key={status} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center transition-all',
                      isCompleted ? 'bg-green-500' : isCurrent ? 'bg-brand-500' : 'bg-gray-100 dark:bg-white/5'
                    )}>
                      {isCompleted ? (
                        <CheckCircle className="w-4 h-4 text-white" />
                      ) : (
                        <div className={cn('w-2 h-2 rounded-full', isCurrent ? 'bg-white' : 'bg-gray-300 dark:bg-gray-600')} />
                      )}
                    </div>
                    <p className={cn('text-[10px] mt-2 font-medium capitalize text-center whitespace-nowrap', isCurrent ? 'text-brand-500' : isCompleted ? 'text-green-500' : 'text-gray-400')}>
                      {status.replace(/_/g, ' ')}
                    </p>
                  </div>
                  {i < 4 && (
                    <div className={cn('flex-1 h-px mx-2', i < currentStepIndex ? 'bg-green-500' : 'bg-gray-200 dark:bg-white/10')} />
                  )}
                </div>
              );
            })}
          </div>

          {order.trackingNumber && (
            <div className="mt-4 p-3 bg-gray-50 dark:bg-white/[0.02] rounded-xl">
              <p className="text-sm text-gray-500">
                Tracking: <span className="font-mono font-semibold text-gray-900 dark:text-white">{order.trackingNumber}</span>
              </p>
            </div>
          )}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        {/* Items */}
        <div className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl p-5 sm:col-span-2">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Items ({order.items?.length})</h2>
          <div className="space-y-4">
            {order.items?.map((item, i) => (
              <div key={i} className="flex gap-4">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-50 dark:bg-dark-900 flex-shrink-0">
                  {item.image && <Image src={item.image} alt={item.title} fill className="object-cover" sizes="64px" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{item.title}</p>
                  <p className="text-xs text-gray-400">{item.brand} · Size {item.size}</p>
                  <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                </div>
                <p className="font-bold text-sm text-gray-900 dark:text-white whitespace-nowrap">
                  {formatPrice(item.subtotal)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping */}
        <div className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl p-5">
          <h2 className="font-bold text-gray-900 dark:text-white mb-3">Shipping Address</h2>
          <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
            <p className="font-medium text-gray-900 dark:text-white">{order.shippingAddress?.fullName}</p>
            <p>{order.shippingAddress?.street}</p>
            <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}</p>
            <p>{order.shippingAddress?.country}</p>
          </div>
        </div>

        {/* Order summary */}
        <div className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl p-5">
          <h2 className="font-bold text-gray-900 dark:text-white mb-3">Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-500">
                <span>Discount</span><span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-500">
              <span>Shipping</span>
              <span>{order.shippingCost === 0 ? <span className="text-green-500">Free</span> : formatPrice(order.shippingCost)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Tax</span><span>{formatPrice(order.tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-100 dark:border-white/5 text-base">
              <span>Total</span><span>{formatPrice(order.totalPrice)}</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5">
            <p className="text-xs text-gray-400 capitalize">Payment: {order.paymentMethod} · <span className="text-green-500 font-medium">{order.paymentStatus}</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
