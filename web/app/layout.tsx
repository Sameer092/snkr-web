import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import Providers from './providers';
import '@/styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'SNKR — Premium Sneaker Marketplace',
    template: '%s | SNKR',
  },
  description: 'Discover exclusive sneakers, limited drops, and authenticated pairs from the world\'s most coveted brands.',
  keywords: ['sneakers', 'shoes', 'nike', 'adidas', 'jordan', 'limited edition', 'exclusive drops'],
  authors: [{ name: 'SNKR' }],
  creator: 'SNKR',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://snkr.app',
    siteName: 'SNKR',
    title: 'SNKR — Premium Sneaker Marketplace',
    description: 'The world\'s most exclusive sneaker marketplace.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'SNKR' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SNKR',
    description: 'Premium Sneaker Marketplace',
    images: ['/og-image.jpg'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white">
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#111',
                color: '#fff',
                border: '1px solid #222',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '500',
              },
              success: {
                iconTheme: { primary: '#ff3e00', secondary: '#fff' },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
