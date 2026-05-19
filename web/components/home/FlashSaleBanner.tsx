'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Zap, ArrowRight } from 'lucide-react';

function useCountdown(hoursFromNow: number) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    // Set the target time only ONCE on client mount — avoids SSR/CSR mismatch
    targetRef.current = Date.now() + hoursFromNow * 3_600_000;

    const update = () => {
      const diff = (targetRef.current || 0) - Date.now();
      if (diff <= 0) { setTimeLeft({ hours: 0, minutes: 0, seconds: 0 }); return; }
      setTimeLeft({
        hours: Math.floor(diff / 3_600_000),
        minutes: Math.floor((diff % 3_600_000) / 60_000),
        seconds: Math.floor((diff % 60_000) / 1_000),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [hoursFromNow]);

  return timeLeft;
}

export default function FlashSaleBanner() {
  const { hours, minutes, seconds } = useCountdown(8);

  return (
    <section className="py-6 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="section"
      >
        <div className="relative rounded-3xl bg-gradient-to-r from-brand-500 via-brand-600 to-orange-500 p-8 md:p-12 overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-20 w-32 h-32 bg-white/10 rounded-full translate-y-1/2" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-3">
                <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                <span className="text-white/80 text-sm font-bold uppercase tracking-widest">Flash Sale</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-none mb-2">
                UP TO 50% OFF
              </h2>
              <p className="text-white/70 text-sm">On selected styles. Limited stock.</p>
            </div>

            {/* Countdown */}
            <div className="flex items-center gap-3">
              {[
                { label: 'HRS', value: hours },
                { label: 'MIN', value: minutes },
                { label: 'SEC', value: seconds },
              ].map(({ label, value }, i) => (
                <div key={label} className="flex items-center gap-3">
                  {i > 0 && <span className="text-2xl font-black text-white/60">:</span>}
                  <div className="text-center">
                    <div className="w-16 h-16 bg-black/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                      <motion.span
                        key={value}
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="text-2xl font-black text-white font-mono"
                      >
                        {String(value).padStart(2, '0')}
                      </motion.span>
                    </div>
                    <p className="text-[10px] text-white/60 font-semibold mt-1 tracking-wider">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/shop?isFlashSale=true"
              className="flex items-center gap-2 px-8 py-4 bg-white text-brand-500 font-bold rounded-full hover:bg-black hover:text-white transition-all duration-300 whitespace-nowrap"
            >
              Shop Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
