'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Eye, Package } from 'lucide-react';
import Image from 'next/image';
import { productService } from '@/services/productService';
import { formatPrice, formatDate } from '@/lib/utils';
import type { Product } from '@/types';
import toast from 'react-hot-toast';
import ProductModal from './ProductModal';

export default function AdminProductsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'products', page, search],
    queryFn: () => productService.getProducts({ page, limit: 20, q: search || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: productService.deleteProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] });
      toast.success('Product deleted');
    },
    onError: () => toast.error('Failed to delete product'),
  });

  const handleDelete = (product: Product) => {
    if (!confirm(`Delete "${product.title}"? This cannot be undone.`)) return;
    deleteMutation.mutate(product._id);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleCreate = () => {
    setSelectedProduct(null);
    setShowModal(true);
  };

  const products = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Products</h1>
          <p className="text-gray-400 text-sm mt-1">{pagination?.totalProducts || 0} total products</p>
        </div>
        <button onClick={handleCreate} className="btn-primary gap-2">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search products..."
          className="input pl-11 max-w-sm"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/[0.02]">
                {['Product', 'Brand', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/[0.02]">
              {isLoading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 skeleton rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-400">
                    <Package className="w-10 h-10 mx-auto mb-3 text-gray-200 dark:text-gray-700" />
                    No products found
                  </td>
                </tr>
              ) : products.map(product => (
                <motion.tr
                  key={product._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-dark-900 flex-shrink-0">
                        {product.images[0] && (
                          <Image src={product.images[0].url} alt={product.title} fill className="object-cover" sizes="48px" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate max-w-xs">{product.title}</p>
                        <p className="text-xs text-gray-400">{product.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">{product.brand}</td>
                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatPrice(product.salePrice || product.price)}
                      </p>
                      {product.salePrice && (
                        <p className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-sm font-semibold ${product.totalStock === 0 ? 'text-red-500' : product.totalStock <= 5 ? 'text-orange-500' : 'text-green-500'}`}>
                      {product.totalStock}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1">
                      {product.isFeatured && <span className="badge bg-purple-500/10 text-purple-500 text-[10px]">Featured</span>}
                      {product.isNewArrival && <span className="badge bg-blue-500/10 text-blue-500 text-[10px]">New</span>}
                      {product.isBestSeller && <span className="badge bg-green-500/10 text-green-500 text-[10px]">Best Seller</span>}
                      {!product.isAvailable && <span className="badge bg-red-500/10 text-red-500 text-[10px]">Unavailable</span>}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <a href={`/product/${product.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                        <Eye className="w-4 h-4" />
                      </a>
                      <button onClick={() => handleEdit(product)} className="p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/5 text-gray-400 hover:text-blue-500 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(product)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/5 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100 dark:border-white/5">
            <p className="text-sm text-gray-400">Page {page} of {pagination.totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-white/5 rounded-lg disabled:opacity-40 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">Prev</button>
              <button disabled={!pagination.hasNextPage} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-white/5 rounded-lg disabled:opacity-40 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">Next</button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            qc.invalidateQueries({ queryKey: ['admin', 'products'] });
          }}
        />
      )}
    </div>
  );
}
