'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, ChevronDown } from 'lucide-react';
import { orderService } from '@/services/orderService';
import { formatPrice, formatDate, ORDER_STATUS_COLORS, cn } from '@/lib/utils';
import type { Order } from '@/types';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'orders', page, search, statusFilter],
    queryFn: () => orderService.getAllOrders({
      page,
      limit: 20,
      ...(search && { search }),
      ...(statusFilter && { status: statusFilter }),
    }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { status: string; trackingNumber?: string } }) =>
      orderService.updateOrderStatus(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'orders'] });
      setSelectedOrder(null);
      toast.success('Order updated');
    },
    onError: () => toast.error('Failed to update order'),
  });

  const orders: Order[] = data?.data || [];
  const pagination = data?.pagination;

  const handleUpdateStatus = () => {
    if (!selectedOrder || !newStatus) return;
    updateMutation.mutate({
      id: selectedOrder._id,
      data: { status: newStatus, ...(trackingNumber && { trackingNumber }) },
    });
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Orders</h1>
          <p className="text-gray-400 text-sm mt-1">{pagination?.totalOrders || 0} total orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by order number..."
            className="input pl-11 w-64"
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="input w-44"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/[0.02]">
                {['Order #', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/[0.02]">
              {isLoading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(8)].map((_, j) => (
                      <td key={j} className="px-4 py-4"><div className="h-4 skeleton rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-400">No orders found</td>
                </tr>
              ) : orders.map(order => (
                <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td className="px-4 py-4">
                    <span className="text-sm font-mono font-semibold text-gray-900 dark:text-white">#{order.orderNumber}</span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">
                    {typeof order.user === 'object' ? order.user?.name : 'N/A'}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-400 whitespace-nowrap">
                    {formatDate(order.createdAt, { month: 'short', day: 'numeric' })}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">
                    {order.items?.length || 0}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                    {formatPrice(order.totalPrice)}
                  </td>
                  <td className="px-4 py-4">
                    <span className={cn('badge text-xs capitalize', order.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500')}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={cn('badge text-xs capitalize', ORDER_STATUS_COLORS[order.orderStatus])}>
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() => { setSelectedOrder(order); setNewStatus(order.orderStatus); setTrackingNumber(order.trackingNumber || ''); }}
                      className="text-xs text-brand-500 hover:text-brand-600 font-medium"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-4 border-t border-gray-100 dark:border-white/5">
            <p className="text-sm text-gray-400">Page {page} of {pagination.totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-white/5 rounded-lg disabled:opacity-40">Prev</button>
              <button disabled={!pagination.hasNextPage} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-white/5 rounded-lg disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Update modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-950 rounded-2xl w-full max-w-md p-6 border border-gray-100 dark:border-white/10">
            <h3 className="font-bold text-gray-900 dark:text-white mb-5">Update Order #{selectedOrder.orderNumber}</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="input">
                  {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>

              {(newStatus === 'shipped' || newStatus === 'out_for_delivery') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tracking Number</label>
                  <input value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} className="input" placeholder="e.g. 1Z999AA10123456784" />
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setSelectedOrder(null)} className="btn-secondary flex-1 py-2.5 text-sm">Cancel</button>
              <button
                onClick={handleUpdateStatus}
                disabled={updateMutation.isPending}
                className="btn-primary flex-1 py-2.5 text-sm"
              >
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
