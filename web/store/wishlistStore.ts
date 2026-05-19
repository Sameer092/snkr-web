import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '@/lib/axios';
import toast from 'react-hot-toast';

interface WishlistState {
  items: string[];
  toggleItem: (productId: string) => Promise<void>;
  setItems: (items: string[]) => void;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      toggleItem: async (productId) => {
        const { items } = get();
        const isWishlisted = items.includes(productId);

        // Optimistic update
        set({
          items: isWishlisted
            ? items.filter(id => id !== productId)
            : [...items, productId],
        });

        try {
          await api.patch(`/users/wishlist/${productId}`);
          toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
        } catch {
          // Revert on error
          set({ items });
          toast.error('Failed to update wishlist');
        }
      },

      setItems: (items) => set({ items }),

      isWishlisted: (productId) => get().items.includes(productId),
    }),
    {
      name: 'snkr-wishlist',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
