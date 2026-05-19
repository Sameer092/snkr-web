'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const CATEGORIES = [
  {
    name: 'Lifestyle',
    description: 'Street-ready silhouettes',
    href: '/shop?category=Lifestyle',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    span: 'col-span-2 row-span-2',
  },
  {
    name: 'Running',
    description: 'Built for performance',
    href: '/shop?category=Running',
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80',
    span: '',
  },
  {
    name: 'Basketball',
    description: 'Court-to-street icons',
    href: '/shop?category=Basketball',
    image: 'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600&q=80',
    span: '',
  },
  {
    name: 'Limited Edition',
    description: 'Exclusive drops',
    href: '/shop?category=Limited Edition',
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80',
    span: 'col-span-2',
  },
];

export default function CategoryGrid() {
  return (
    <section className="section py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mb-10"
      >
        <p className="text-sm font-semibold text-brand-500 uppercase tracking-wider mb-2">Browse By</p>
        <h2 className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
          Categories
        </h2>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-4 grid-rows-[200px_200px] gap-4">
        {CATEGORIES.map((cat, i) => (
          <motion.div
            key={cat.name}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className={cat.span}
          >
            <Link href={cat.href} className="group relative block h-full rounded-2xl overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute inset-0 p-5 flex flex-col justify-end">
                <p className="text-xs text-white/60 mb-1">{cat.description}</p>
                <h3 className="text-xl font-black text-white tracking-tight">{cat.name}</h3>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
