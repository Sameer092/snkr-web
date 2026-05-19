import api from '@/lib/axios';
import type { Order } from '@/types';

export const orderService = {
  createPaymentIntent: async (data: {
    items: { productId: string; size: string; quantity: number }[];
    couponCode?: string;
    shippingMethod?: string;
  }) => {
    const { data: response } = await api.post('/orders/payment-intent', data);
    return response.data;
  },

  createOrder: async (data: {
    paymentIntentId: string;
    items: unknown[];
    shippingAddress: unknown;
    shippingMethod: string;
    couponCode?: string;
    subtotal: number;
    shippingCost: number;
    tax: number;
    discount: number;
    totalPrice: number;
  }) => {
    const { data: response } = await api.post('/orders', data);
    return response.data;
  },

  getMyOrders: async (params?: { page?: number; limit?: number; status?: string }) => {
    const { data } = await api.get('/orders/my', { params });
    return data;
  },

  getOrder: async (id: string): Promise<{ order: Order }> => {
    const { data } = await api.get(`/orders/my/${id}`);
    return data.data;
  },

  cancelOrder: async (id: string) => {
    const { data } = await api.patch(`/orders/my/${id}/cancel`);
    return data;
  },

  requestReturn: async (id: string, reason: string) => {
    const { data } = await api.post(`/orders/my/${id}/return`, { reason });
    return data;
  },

  // Admin
  getAllOrders: async (params?: Record<string, string | number>) => {
    const { data } = await api.get('/orders', { params });
    return data;
  },

  updateOrderStatus: async (id: string, data: { status: string; trackingNumber?: string; trackingUrl?: string }) => {
    const { data: response } = await api.patch(`/orders/${id}/status`, data);
    return response;
  },

  getAnalytics: async (period = '30d') => {
    const { data } = await api.get(`/orders/admin/analytics?period=${period}`);
    return data.data;
  },
};
