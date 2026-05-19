'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Star, ThumbsUp, CheckCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import api from '@/lib/axios';
import { useAuthStore } from '@/store/authStore';
import { formatDate, cn } from '@/lib/utils';
import type { Review } from '@/types';
import toast from 'react-hot-toast';

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().min(10, 'Review must be at least 10 characters'),
  fit: z.enum(['runs_small', 'true_to_size', 'runs_large']).optional(),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

export default function ReviewSection({ productId }: { productId: string }) {
  const { isAuthenticated } = useAuthStore();
  const qc = useQueryClient();
  const [hoverRating, setHoverRating] = useState(0);
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', productId],
    queryFn: async () => {
      const { data } = await api.get(`/reviews/product/${productId}`);
      return data;
    },
  });

  const { register, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0 },
  });

  const rating = watch('rating');

  const submitMutation = useMutation({
    mutationFn: async (data: ReviewFormData) => {
      await api.post('/reviews', { ...data, productId });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', productId] });
      qc.invalidateQueries({ queryKey: ['product'] });
      reset();
      setShowForm(false);
      toast.success('Review submitted!');
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Failed to submit review');
    },
  });

  const helpfulMutation = useMutation({
    mutationFn: (reviewId: string) => api.patch(`/reviews/${reviewId}/helpful`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reviews', productId] }),
  });

  const reviews: Review[] = data?.data || [];
  const ratingBreakdown: { _id: number; count: number }[] = data?.pagination?.ratingBreakdown || [];
  const totalReviews = data?.pagination?.totalReviews || 0;

  const avgRating = reviews.length > 0
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="space-y-8">
      {/* Summary */}
      {reviews.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-8 p-6 bg-gray-50 dark:bg-white/[0.02] rounded-2xl">
          <div className="text-center sm:text-left">
            <div className="text-5xl font-black text-gray-900 dark:text-white">{avgRating.toFixed(1)}</div>
            <div className="flex items-center justify-center sm:justify-start gap-1 mt-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={cn('w-5 h-5', i < Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 dark:text-gray-700')} />
              ))}
            </div>
            <p className="text-sm text-gray-400 mt-1">{totalReviews} reviews</p>
          </div>

          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map(star => {
              const count = ratingBreakdown.find(r => r._id === star)?.count || 0;
              const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-3">
                  <span className="text-xs w-3 text-gray-400">{star}</span>
                  <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                  <div className="flex-1 h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: 0.1 }}
                      className="h-full bg-yellow-400 rounded-full"
                    />
                  </div>
                  <span className="text-xs text-gray-400 w-8">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Write review */}
      {isAuthenticated && !showForm && (
        <button onClick={() => setShowForm(true)} className="btn-secondary text-sm">
          Write a Review
        </button>
      )}

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit(data => submitMutation.mutate(data))}
          className="bg-gray-50 dark:bg-white/[0.02] p-6 rounded-2xl space-y-4"
        >
          <h3 className="font-bold text-gray-900 dark:text-white">Your Review</h3>

          {/* Star rating */}
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rating *</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setValue('rating', star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <Star className={cn('w-7 h-7 transition-colors', star <= (hoverRating || rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 dark:text-gray-600')} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
            <input {...register('title')} placeholder="Sum up your review..." className="input mt-1" />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Review *</label>
            <textarea
              {...register('comment')}
              rows={4}
              placeholder="Tell others about your experience..."
              className="input mt-1 resize-none"
            />
            {errors.comment && <p className="text-xs text-red-500 mt-1">{errors.comment.message}</p>}
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Fit</p>
            <div className="flex gap-2">
              {[['runs_small', 'Runs Small'], ['true_to_size', 'True to Size'], ['runs_large', 'Runs Large']].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setValue('fit', value as ReviewFormData['fit'])}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border',
                    watch('fit') === value
                      ? 'bg-gray-900 dark:bg-white text-white dark:text-black border-transparent'
                      : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={submitMutation.isPending} className="btn-primary text-sm py-2.5">
              {submitMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost text-sm">
              Cancel
            </button>
          </div>
        </motion.form>
      )}

      {/* Reviews list */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse space-y-3 p-4 border border-gray-100 dark:border-white/5 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 skeleton rounded-full" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 skeleton rounded w-1/4" />
                  <div className="h-3 skeleton rounded w-1/6" />
                </div>
              </div>
              <div className="h-4 skeleton rounded w-full" />
              <div className="h-4 skeleton rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Star className="w-10 h-10 mx-auto mb-3 text-gray-200 dark:text-gray-700" />
          <p className="font-medium">No reviews yet</p>
          <p className="text-sm mt-1">Be the first to share your thoughts</p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map(review => (
            <motion.div
              key={review._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-500/10 flex items-center justify-center flex-shrink-0 text-brand-500 font-bold text-sm">
                  {review.user.name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">{review.user.name}</p>
                    {review.isVerifiedPurchase && (
                      <span className="flex items-center gap-1 text-xs text-green-500">
                        <CheckCircle className="w-3 h-3" /> Verified Purchase
                      </span>
                    )}
                    <span className="text-xs text-gray-400 ml-auto">{formatDate(review.createdAt)}</span>
                  </div>
                  <div className="flex gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={cn('w-3.5 h-3.5', i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 dark:text-gray-700')} />
                    ))}
                  </div>
                </div>
              </div>

              {review.title && (
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{review.title}</p>
              )}
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{review.comment}</p>

              {review.fit && (
                <span className="inline-block text-xs bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400 px-2 py-1 rounded-lg">
                  Fit: {review.fit.replace(/_/g, ' ')}
                </span>
              )}

              <button
                onClick={() => helpfulMutation.mutate(review._id)}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                Helpful ({review.helpfulVotes})
              </button>

              <hr className="border-gray-100 dark:border-white/5" />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
