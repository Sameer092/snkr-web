import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';
import toast from 'react-hot-toast';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  coupon: { code: string; discountAmount: number } | null;
  addItem: (product: Product, size: string, quantity?: number) => void;
  removeItem: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  applyCoupon: (coupon: { code: string; discountAmount: number }) => void;
  removeCoupon: () => void;
  itemCount: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      coupon: null,

      addItem: (product, size, quantity = 1) => {
        const { items } = get();
        const existingIndex = items.findIndex(
          item => item.productId === product._id && item.size === size
        );

        const variant = product.variants.find(v => v.size === size);
        const maxStock = variant?.stock || 0;

        if (existingIndex > -1) {
          const existing = items[existingIndex];
          const newQty = existing.quantity + quantity;

          if (newQty > maxStock) {
            toast.error(`Only ${maxStock} available in size ${size}`);
            return;
          }

          const updatedItems = [...items];
          updatedItems[existingIndex] = { ...existing, quantity: newQty };
          set({ items: updatedItems, isOpen: true });
        } else {
          if (quantity > maxStock) {
            toast.error(`Only ${maxStock} available in size ${size}`);
            return;
          }

          set({
            items: [...items, {
              productId: product._id,
              product,
              size,
              quantity,
              price: product.salePrice || product.price,
            }],
            isOpen: true,
          });
        }

        toast.success('Added to cart');
      },

      removeItem: (productId, size) => {
        set(state => ({
          items: state.items.filter(item => !(item.productId === productId && item.size === size)),
        }));
      },

      updateQuantity: (productId, size, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId, size);
          return;
        }

        set(state => ({
          items: state.items.map(item =>
            item.productId === productId && item.size === size
              ? { ...item, quantity }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [], coupon: null }),

      toggleCart: () => set(state => ({ isOpen: !state.isOpen })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      applyCoupon: (coupon) => set({ coupon }),
      removeCoupon: () => set({ coupon: null }),

      itemCount: () => get().items.reduce((acc, item) => acc + item.quantity, 0),

      subtotal: () => get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    }),
    {
      name: 'snkr-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, coupon: state.coupon }),
    }
  )
);
