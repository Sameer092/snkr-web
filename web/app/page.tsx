import { Suspense } from 'react';
import HeroSection from '@/components/home/HeroSection';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import BrandScroll from '@/components/home/BrandScroll';
import NewArrivals from '@/components/home/NewArrivals';
import BestSellers from '@/components/home/BestSellers';
import CategoryGrid from '@/components/home/CategoryGrid';
import FlashSaleBanner from '@/components/home/FlashSaleBanner';
import NewsletterSection from '@/components/home/NewsletterSection';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import ProductCardSkeleton from '@/components/product/ProductCardSkeleton';

function ProductsGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
      {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="pt-16 lg:pt-18">
        <HeroSection />
        <BrandScroll />
        <Suspense fallback={<div className="section py-16"><ProductsGrid /></div>}>
          <FeaturedProducts />
        </Suspense>
        <CategoryGrid />
        <FlashSaleBanner />
        <Suspense fallback={<div className="section py-16"><ProductsGrid /></div>}>
          <NewArrivals />
        </Suspense>
        <Suspense fallback={<div className="section py-16"><ProductsGrid /></div>}>
          <BestSellers />
        </Suspense>
        <NewsletterSection />
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
