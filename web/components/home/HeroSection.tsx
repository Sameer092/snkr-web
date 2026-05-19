'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';

const HERO_SLIDES = [
  {
    title: 'DROP SEASON',
    subtitle: 'SS 2024',
    description: 'The most coveted silhouettes. Authenticated. Exclusive. Yours.',
    cta: 'Shop New Arrivals',
    href: '/shop?isNewArrival=true',
    badge: 'Limited Edition',
    accent: '#ff3e00',
    bg: 'from-black via-gray-950 to-black',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80',
  },
  {
    title: 'AIR JORDAN',
    subtitle: 'HERITAGE',
    description: 'Where basketball culture meets street fashion. Every pair tells a story.',
    cta: 'Shop Jordan',
    href: '/shop?brand=Jordan',
    badge: 'Iconic',
    accent: '#dc2626',
    bg: 'from-red-950 via-black to-black',
    image: 'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=1200&q=80',
  },
  {
    title: 'FUTURE RUNNING',
    subtitle: 'TECH SERIES',
    description: 'Performance meets aesthetic. Built for speed, designed for the streets.',
    cta: 'Explore Running',
    href: '/shop?category=Running',
    badge: 'New Tech',
    accent: '#2563eb',
    bg: 'from-blue-950 via-black to-black',
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1200&q=80',
  },
];

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const slide = HERO_SLIDES[activeSlide];

  return (
    <section ref={containerRef} className="relative h-[100svh] min-h-[600px] overflow-hidden">
      {/* Background */}
      <motion.div style={{ y }} className="absolute inset-0 pointer-events-none">
        <AnimatedBackground slides={HERO_SLIDES} activeIndex={activeSlide} />
      </motion.div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="section w-full">
          <div className="max-w-2xl">
            {/* Badge */}
            <motion.div
              key={`badge-${activeSlide}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold tracking-wider uppercase mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse-brand" />
                {slide.badge}
              </span>
            </motion.div>

            {/* Title */}
            <motion.div
              key={`title-${activeSlide}`}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <p className="text-sm font-medium text-white/60 uppercase tracking-[0.3em] mb-2">
                {slide.subtitle}
              </p>
              <h1 className="text-[clamp(3rem,8vw,7rem)] font-black text-white leading-none tracking-tight">
                {slide.title}
              </h1>
            </motion.div>

            {/* Description */}
            <motion.p
              key={`desc-${activeSlide}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-white/70 text-lg mt-6 max-w-md leading-relaxed"
            >
              {slide.description}
            </motion.p>

            {/* CTAs */}
            <motion.div
              key={`cta-${activeSlide}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex items-center gap-4 mt-10"
            >
              <Link
                href={slide.href}
                className="group flex items-center gap-2 px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-brand-500 hover:text-white transition-all duration-300 hover:scale-105"
              >
                {slide.cta}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/shop"
                className="flex items-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-full hover:bg-white/20 transition-all duration-300"
              >
                <Play className="w-4 h-4 fill-current" />
                Watch Film
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveSlide(i)}
            className={`h-1 rounded-full transition-all duration-300 ${
              i === activeSlide ? 'w-8 bg-white' : 'w-2 bg-white/30 hover:bg-white/60'
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute bottom-8 right-8 z-20 text-white/40 text-sm font-mono hidden sm:block">
        {String(activeSlide + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-8 z-20 hidden sm:flex flex-col items-center gap-2"
      >
        <div className="w-px h-12 bg-gradient-to-b from-transparent to-white/40" />
        <span className="text-white/40 text-xs tracking-wider rotate-90 origin-center translate-y-6">SCROLL</span>
      </motion.div>
    </section>
  );
}

function AnimatedBackground({ slides, activeIndex }: { slides: typeof HERO_SLIDES; activeIndex: number }) {
  return (
    <div className="w-full h-full relative">
      {slides.map((slide, i) => (
        <motion.div
          key={i}
          initial={false}
          animate={{ opacity: i === activeIndex ? 1 : 0 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.image}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className={`absolute inset-0 bg-gradient-to-br ${slide.bg} opacity-50`} />
        </motion.div>
      ))}
    </div>
  );
}
