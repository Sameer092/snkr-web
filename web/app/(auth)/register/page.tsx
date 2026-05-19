'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  terms: z.boolean().refine(v => v, 'You must accept the terms'),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { fetchMe } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const password = watch('password', '');
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
  ];

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await authService.register({ name: data.name, email: data.email, password: data.password });
      await fetchMe();
      toast.success('Account created!');
      router.push('/');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-sm"
    >
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-white">Create account</h1>
        <p className="text-gray-400 mt-2">Join the most exclusive sneaker community</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
          <input
            {...register('name')}
            type="text"
            placeholder="Jordan Smith"
            className="input bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-brand-500"
          />
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
          <input
            {...register('email')}
            type="email"
            placeholder="you@example.com"
            className="input bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-brand-500"
          />
          {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
          <div className="relative">
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              className="input bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-brand-500 pr-12"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {password && (
            <div className="flex gap-3 mt-2">
              {checks.map(c => (
                <span key={c.label} className={`flex items-center gap-1 text-xs ${c.ok ? 'text-green-400' : 'text-gray-500'}`}>
                  <Check className="w-3 h-3" /> {c.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer">
          <input {...register('terms')} type="checkbox" className="mt-0.5 w-4 h-4 rounded border-white/20 text-brand-500 focus:ring-brand-500 focus:ring-offset-0 bg-white/5" />
          <span className="text-sm text-gray-400">
            I agree to the{' '}
            <Link href="/terms" className="text-white hover:text-brand-500">Terms of Service</Link>
            {' '}and{' '}
            <Link href="/privacy" className="text-white hover:text-brand-500">Privacy Policy</Link>
          </span>
        </label>
        {errors.terms && <p className="text-xs text-red-400">{errors.terms.message}</p>}

        <button type="submit" disabled={isLoading} className="btn-primary w-full gap-2 py-3.5">
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>Create Account <ArrowRight className="w-4 h-4" /></>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-white hover:text-brand-500 font-medium">Sign in</Link>
      </p>
    </motion.div>
  );
}
