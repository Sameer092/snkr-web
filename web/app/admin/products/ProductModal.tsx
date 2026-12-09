'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { productService } from '@/services/productService';
import type { Product } from '@/types';
import toast from 'react-hot-toast';

const schema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  shortDescription: z.string().optional(),
  brand: z.string().min(1),
  category: z.string().min(1),
  gender: z.string().min(1),
  price: z.coerce.number().positive(),
  salePrice: z.coerce.number().optional(),
  colorway: z.string().optional(),
  styleCode: z.string().optional(),
  isFeatured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isFlashSale: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

interface Variant { size: string; stock: number }

export default function ProductModal({ product, onClose, onSaved }: {
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [variants, setVariants] = useState<Variant[]>(
    product?.variants?.map(v => ({ size: v.size, stock: v.stock })) || [{ size: '', stock: 0 }]
  );

  const { register, handleSubmit, formState: { errors } } = useForm<z.input<typeof schema>, unknown, FormData>({
    resolver: zodResolver(schema),
    defaultValues: product ? {
      title: product.title,
      description: product.description,
      shortDescription: product.shortDescription || '',
      brand: product.brand,
      category: product.category,
      gender: product.gender,
      price: product.price,
      salePrice: product.salePrice,
      colorway: product.colorway || '',
      styleCode: product.styleCode || '',
      isFeatured: product.isFeatured,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      isFlashSale: product.isFlashSale,
    } : {},
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== '') formData.append(key, String(value));
      });
      formData.append('variants', JSON.stringify(variants.filter(v => v.size)));
      images.forEach(img => formData.append('images', img));

      if (product) {
        await productService.updateProduct(product._id, formData);
        toast.success('Product updated');
      } else {
        await productService.createProduct(formData);
        toast.success('Product created');
      }
      onSaved();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Failed to save product');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-dark-950 rounded-2xl w-full max-w-2xl my-8 border border-gray-100 dark:border-white/10"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {product ? 'Edit Product' : 'Add Product'}
            </h2>
            <button onClick={onClose} className="btn-ghost p-2"><X className="w-5 h-5" /></button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title *</label>
                <input {...register('title')} className="input" />
                {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand *</label>
                <select {...register('brand')} className="input">
                  <option value="">Select Brand</option>
                  {['Nike', 'Adidas', 'Jordan', 'New Balance', 'Puma', 'Reebok', 'Converse', 'Vans', 'Asics', 'Saucony', 'On Running', 'Salomon', 'Other'].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                <select {...register('category')} className="input">
                  <option value="">Select Category</option>
                  {['Sneakers', 'Running', 'Basketball', 'Lifestyle', 'Training', 'Skateboarding', 'Soccer', 'Tennis', 'Kids', 'Limited Edition'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender *</label>
                <select {...register('gender')} className="input">
                  <option value="">Select Gender</option>
                  {['Men', 'Women', 'Unisex', 'Kids'].map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Colorway</label>
                <input {...register('colorway')} className="input" placeholder="e.g. University Red/White" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price ($) *</label>
                <input {...register('price')} type="number" step="0.01" className="input" />
                {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sale Price ($)</label>
                <input {...register('salePrice')} type="number" step="0.01" className="input" />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
                <textarea {...register('description')} rows={3} className="input resize-none" />
                {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
              </div>
            </div>

            {/* Variants */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Sizes & Stock</label>
                <button type="button" onClick={() => setVariants(v => [...v, { size: '', stock: 0 }])} className="text-xs text-brand-500 flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Size
                </button>
              </div>
              <div className="space-y-2">
                {variants.map((v, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={v.size}
                      onChange={e => setVariants(vs => vs.map((vv, ii) => ii === i ? { ...vv, size: e.target.value } : vv))}
                      placeholder="Size (e.g. 10)"
                      className="input w-32"
                    />
                    <input
                      type="number"
                      value={v.stock}
                      onChange={e => setVariants(vs => vs.map((vv, ii) => ii === i ? { ...vv, stock: parseInt(e.target.value) || 0 } : vv))}
                      placeholder="Stock"
                      className="input w-24"
                    />
                    <button type="button" onClick={() => setVariants(vs => vs.filter((_, ii) => ii !== i))} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Images</label>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 dark:border-white/10 rounded-xl cursor-pointer hover:border-brand-500 transition-colors">
                <Upload className="w-8 h-8 text-gray-300 dark:text-gray-600 mb-2" />
                <p className="text-sm text-gray-400">Click to upload (max 10)</p>
                <p className="text-xs text-gray-300 dark:text-gray-600">PNG, JPG up to 10MB</p>
                <input type="file" className="hidden" multiple accept="image/*" onChange={e => e.target.files && setImages(Array.from(e.target.files).slice(0, 10))} />
              </label>
              {images.length > 0 && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {images.map((img, i) => (
                    <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={URL.createObjectURL(img)} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setImages(imgs => imgs.filter((_, ii) => ii !== i))} className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px]">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Flags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Flags</label>
              <div className="flex flex-wrap gap-4">
                {[
                  { name: 'isFeatured', label: 'Featured' },
                  { name: 'isNewArrival', label: 'New Arrival' },
                  { name: 'isBestSeller', label: 'Best Seller' },
                  { name: 'isFlashSale', label: 'Flash Sale' },
                ].map(({ name, label }) => (
                  <label key={name} className="flex items-center gap-2 cursor-pointer">
                    <input {...register(name as keyof FormData)} type="checkbox" className="w-4 h-4 rounded text-brand-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-white/5">
              <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3">Cancel</button>
              <button type="submit" disabled={isLoading} className="btn-primary flex-1 py-3 gap-2">
                {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : product ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
