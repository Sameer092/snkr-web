'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const BRANDS = ['Nike', 'Adidas', 'Jordan', 'New Balance', 'Puma', 'Reebok', 'Converse', 'Vans', 'Asics', 'Saucony', 'On Running', 'Salomon'];

export default function BrandScroll() {
  return (
    <section className="py-12 border-y border-gray-100 dark:border-white/5 overflow-hidden bg-gray-50/50 dark:bg-white/[0.02]">
      <div className="flex gap-0">
        {[0, 1].map((dupeIdx) => (
          <motion.div
            key={dupeIdx}
            animate={{ x: ['0%', '-100%'] }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
            className="flex items-center gap-12 flex-shrink-0"
          >
            {BRANDS.map((brand) => (
              <Link
                key={`${dupeIdx}-${brand}`}
                href={`/shop?brand=${encodeURIComponent(brand)}`}
                className="flex-shrink-0 text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors font-bold text-lg tracking-tight whitespace-nowrap px-4"
              >
                {brand.toUpperCase()}
              </Link>
            ))}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
