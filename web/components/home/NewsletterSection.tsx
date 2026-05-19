'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setSubmitted(true);
    setIsLoading(false);
  };

  return (
    <section className="section py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative rounded-3xl bg-gray-900 dark:bg-white/[0.03] border border-white/5 p-12 md:p-20 text-center overflow-hidden"
      >
        {/* Decorative background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-xl mx-auto">
          <p className="text-sm font-semibold text-brand-500 uppercase tracking-widest mb-4">Stay Ahead</p>
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            Get Early Access
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            Subscribe for exclusive drops, member-only sales, and first access to limited releases.
          </p>

          {submitted ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center gap-3"
            >
              <CheckCircle className="w-12 h-12 text-green-400" />
              <p className="text-white font-semibold text-lg">You&apos;re on the list!</p>
              <p className="text-gray-400 text-sm">We&apos;ll notify you about exclusive drops and early access.</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="flex-1 px-5 py-3.5 bg-white/10 border border-white/10 text-white placeholder-gray-500 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white/15 transition-all"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-6 py-3.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Subscribe
                  </>
                )}
              </button>
            </form>
          )}

          <p className="text-gray-600 text-xs mt-5">No spam. Unsubscribe anytime.</p>
        </div>
      </motion.div>
    </section>
  );
}
