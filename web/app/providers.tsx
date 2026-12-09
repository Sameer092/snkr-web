'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ThemeProvider } from 'next-themes';
import { queryClient } from '@/lib/queryClient';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useWishlistStore } from '@/store/wishlistStore';

function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const { fetchMe, user } = useAuthStore();
  const { setItems } = useWishlistStore();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      fetchMe().then(() => {
        const authState = useAuthStore.getState();
        if (authState.user?.wishlist) {
          setItems(authState.user.wishlist);
        }
      });
    }
  }, [fetchMe, setItems]);

  useEffect(() => {
    if (user?.wishlist) {
      setItems(user.wishlist);
    }
  }, [user, setItems]);

  return <>{children}</>;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <QueryClientProvider client={queryClient}>
        <AuthBootstrap>
          {children}
        </AuthBootstrap>
        {process.env.NODE_ENV === 'development' && <ReactQueryDevtools />}
      </QueryClientProvider>
    </ThemeProvider>
  );
}
