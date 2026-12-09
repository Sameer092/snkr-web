'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Check, ChevronRight, ShoppingBag, Truck, CreditCard, Lock } from 'lucide-react';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { orderService } from '@/services/orderService';
import { formatPrice, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const addressSchema = z.object({
  fullName: z.string().min(2, 'Required'),
  phone: z.string().min(10, 'Valid phone required'),
  street: z.string().min(5, 'Required'),
  city: z.string().min(2, 'Required'),
  state: z.string().min(2, 'Required'),
  country: z.string().min(2, 'Required'),
  zipCode: z.string().min(4, 'Required'),
});

type AddressFormData = z.infer<typeof addressSchema>;

const STEPS = [
  { id: 1, label: 'Cart', icon: ShoppingBag },
  { id: 2, label: 'Shipping', icon: Truck },
  { id: 3, label: 'Payment', icon: CreditCard },
];

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard', desc: '5-7 business days', price: 9.99 },
  { id: 'express', label: 'Express', desc: '2-3 business days', price: 19.99 },
  { id: 'overnight', label: 'Overnight', desc: 'Next business day', price: 34.99 },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, coupon, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const [step, setStep] = useState(2);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [clientSecret, setClientSecret] = useState('');
  const [paymentIntentId, setPaymentIntentId] = useState('');
  const [orderBreakdown, setOrderBreakdown] = useState<{
    subtotal: number; discount: number; shippingCost: number; tax: number; totalPrice: number;
  } | null>(null);
  const [validatedItems, setValidatedItems] = useState<unknown[]>([]);
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      country: 'United States',
      ...(user?.addresses?.[0] || {}),
    },
  });

  useEffect(() => {
    if (!isAuthenticated) { router.push('/login?redirect=/checkout'); return; }
    if (items.length === 0) { router.push('/cart'); return; }
  }, [isAuthenticated, items, router]);

  const sub = subtotal();
  const shippingCost = sub >= 150 ? 0 : (SHIPPING_OPTIONS.find(s => s.id === shippingMethod)?.price || 9.99);
  const discount = coupon?.discountAmount || 0;
  const tax = (sub - discount) * 0.08;
  const total = sub - discount + shippingCost + tax;

  const onShippingSubmit = async (address: AddressFormData) => {
    setIsCreatingIntent(true);
    try {
      const result = await orderService.createPaymentIntent({
        items: items.map(item => ({ productId: item.productId, size: item.size, quantity: item.quantity })),
        couponCode: coupon?.code,
        shippingMethod,
      });

      setClientSecret(result.clientSecret);
      setPaymentIntentId(result.paymentIntentId);
      setOrderBreakdown(result.breakdown);
      setValidatedItems(result.items);
      setStep(3);

      sessionStorage.setItem('checkout_address', JSON.stringify(address));
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Failed to initialize payment');
    } finally {
      setIsCreatingIntent(false);
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <div className="section py-8 max-w-6xl">
        {/* Steps */}
        <div className="flex items-center justify-center gap-0 mb-10">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div className={cn('flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all', step >= s.id ? 'text-brand-500' : 'text-gray-400')}>
                <div className={cn('w-8 h-8 rounded-full flex items-center justify-center transition-all', step > s.id ? 'bg-brand-500 text-white' : step === s.id ? 'bg-brand-500/10 text-brand-500 border-2 border-brand-500' : 'bg-gray-100 dark:bg-white/5 text-gray-400')}>
                  {step > s.id ? <Check className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                </div>
                <span className="hidden sm:block">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn('w-16 h-px mx-2', step > s.id ? 'bg-brand-500' : 'bg-gray-200 dark:bg-white/10')} />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Main content */}
          <div className="lg:col-span-3 space-y-6">
            <AnimatePresence mode="wait">
              {step === 2 && (
                <motion.div key="shipping" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="bg-white dark:bg-dark-950 rounded-2xl p-6 space-y-5 border border-gray-100 dark:border-white/5">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Shipping Address</h2>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                        <input {...register('fullName')} className="input" />
                        {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                        <input {...register('phone')} type="tel" className="input" />
                        {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ZIP Code</label>
                        <input {...register('zipCode')} className="input" />
                        {errors.zipCode && <p className="text-xs text-red-500 mt-1">{errors.zipCode.message}</p>}
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Street Address</label>
                        <input {...register('street')} className="input" />
                        {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                        <input {...register('city')} className="input" />
                        {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                        <input {...register('state')} className="input" />
                        {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>}
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Country</label>
                        <input {...register('country')} className="input" />
                        {errors.country && <p className="text-xs text-red-500 mt-1">{errors.country.message}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Shipping method */}
                  <div className="bg-white dark:bg-dark-950 rounded-2xl p-6 border border-gray-100 dark:border-white/5">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Shipping Method</h2>
                    <div className="space-y-3">
                      {SHIPPING_OPTIONS.map(opt => {
                        const isFree = sub >= 150 && opt.id === 'standard';
                        return (
                          <label
                            key={opt.id}
                            className={cn(
                              'flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all',
                              shippingMethod === opt.id
                                ? 'border-brand-500 bg-brand-500/5'
                                : 'border-gray-100 dark:border-white/5 hover:border-gray-200 dark:hover:border-white/10'
                            )}
                          >
                            <input
                              type="radio"
                              name="shipping"
                              value={opt.id}
                              checked={shippingMethod === opt.id}
                              onChange={() => setShippingMethod(opt.id)}
                              className="text-brand-500 focus:ring-brand-500"
                            />
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900 dark:text-white">{opt.label}</p>
                              <p className="text-sm text-gray-400">{opt.desc}</p>
                            </div>
                            <p className="font-bold text-gray-900 dark:text-white">
                              {isFree ? <span className="text-green-500">Free</span> : formatPrice(opt.price)}
                            </p>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    onClick={handleSubmit(onShippingSubmit)}
                    disabled={isCreatingIntent}
                    className="btn-primary w-full gap-2 py-4 text-base"
                  >
                    {isCreatingIntent ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>Continue to Payment <ChevronRight className="w-5 h-5" /></>
                    )}
                  </button>
                </motion.div>
              )}

              {step === 3 && clientSecret && (
                <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'night', variables: { colorPrimary: '#ff3e00' } } }}>
                    <PaymentForm
                      paymentIntentId={paymentIntentId}
                      breakdown={orderBreakdown}
                      validatedItems={validatedItems}
                      shippingMethod={shippingMethod}
                      onBack={() => setStep(2)}
                    />
                  </Elements>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-dark-950 rounded-2xl p-6 border border-gray-100 dark:border-white/5 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Order Summary</h2>

              <div className="space-y-4 max-h-64 overflow-y-auto mb-5">
                {items.map(item => (
                  <div key={`${item.productId}-${item.size}`} className="flex gap-3">
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-50 dark:bg-dark-900 flex-shrink-0">
                      {item.product.images[0] && (
                        <Image src={item.product.images[0].url} alt={item.product.title} fill className="object-cover" sizes="56px" />
                      )}
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.product.title}</p>
                      <p className="text-xs text-gray-400">Size {item.size}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 dark:border-white/5 pt-4 space-y-2.5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span><span>{formatPrice(sub)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-green-500">
                    <span>Discount ({coupon?.code})</span><span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Shipping</span>
                  <span>{shippingCost === 0 ? <span className="text-green-500">Free</span> : formatPrice(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Tax</span><span>{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base pt-3 border-t border-gray-100 dark:border-white/5">
                  <span>Total</span><span>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-5 p-3 bg-gray-50 dark:bg-white/[0.02] rounded-xl">
                <Lock className="w-4 h-4 text-green-500" />
                <p className="text-xs text-gray-400">Secure checkout powered by Stripe</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentForm({
  paymentIntentId, breakdown, validatedItems, shippingMethod, onBack,
}: {
  paymentIntentId: string;
  breakdown: unknown;
  validatedItems: unknown[];
  shippingMethod: string;
  onBack: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const { clearCart, coupon } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (error) {
        toast.error(error.message || 'Payment failed');
        return;
      }

      const address = JSON.parse(sessionStorage.getItem('checkout_address') || '{}');
      const bd = breakdown as { subtotal: number; discount: number; shippingCost: number; tax: number; totalPrice: number };

      const order = await orderService.createOrder({
        paymentIntentId,
        items: validatedItems,
        shippingAddress: address,
        shippingMethod,
        couponCode: coupon?.code,
        subtotal: bd.subtotal,
        shippingCost: bd.shippingCost,
        tax: bd.tax,
        discount: bd.discount,
        totalPrice: bd.totalPrice,
      });

      clearCart();
      sessionStorage.removeItem('checkout_address');
      router.push(`/orders/${(order as { order: { _id: string } }).order._id}?success=true`);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Order creation failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-5">
      <div className="bg-white dark:bg-dark-950 rounded-2xl p-6 border border-gray-100 dark:border-white/5">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Payment Details</h2>
        <PaymentElement />
      </div>

      <div className="flex gap-3">
        <button type="button" onClick={onBack} className="btn-secondary flex-1 py-4">
          ← Back
        </button>
        <button type="submit" disabled={!stripe || isProcessing} className="btn-primary flex-1 gap-2 py-4 text-base">
          {isProcessing ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <><Lock className="w-4 h-4" /> Pay Now</>
          )}
        </button>
      </div>
    </form>
  );
}
