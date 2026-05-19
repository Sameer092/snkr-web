import api from '@/lib/axios';
import type { Product, ProductFilters, PaginatedResponse, ApiResponse } from '@/types';

export const productService = {
  getProducts: async (filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    });
    const { data } = await api.get(`/products?${params.toString()}`);
    return data;
  },

  getProduct: async (slug: string): Promise<ApiResponse<{ product: Product }>> => {
    const { data } = await api.get(`/products/${slug}`);
    return data;
  },

  getFeatured: async (): Promise<ApiResponse<{ products: Product[] }>> => {
    const { data } = await api.get('/products/featured');
    return data;
  },

  getNewArrivals: async (): Promise<ApiResponse<{ products: Product[] }>> => {
    const { data } = await api.get('/products/new-arrivals');
    return data;
  },

  getBestSellers: async (): Promise<ApiResponse<{ products: Product[] }>> => {
    const { data } = await api.get('/products/best-sellers');
    return data;
  },

  getRelated: async (slug: string): Promise<ApiResponse<{ products: Product[] }>> => {
    const { data } = await api.get(`/products/${slug}/related`);
    return data;
  },

  getSearchSuggestions: async (q: string): Promise<ApiResponse<{ suggestions: Product[] }>> => {
    const { data } = await api.get(`/products/search/suggestions?q=${encodeURIComponent(q)}`);
    return data;
  },

  createProduct: async (formData: FormData) => {
    const { data } = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  updateProduct: async (id: string, formData: FormData) => {
    const { data } = await api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  deleteProduct: async (id: string) => {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
};
