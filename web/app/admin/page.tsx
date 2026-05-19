'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { DollarSign, ShoppingBag, Users, TrendingUp, ArrowUpRight, ArrowDownRight, Package } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { orderService } from '@/services/orderService';
import { formatPrice, formatDate } from '@/lib/utils';

export default function AdminDashboard() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: () => orderService.getAnalytics('30d'),
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['admin', 'orders', 'recent'],
    queryFn: () => orderService.getAllOrders({ page: 1, limit: 5 }),
  });

  const stats = [
    {
      label: 'Total Revenue',
      value: formatPrice(analytics?.totalRevenue || 0),
      icon: DollarSign,
      change: '+12.5%',
      positive: true,
      color: 'text-green-500 bg-green-500/10',
    },
    {
      label: 'Total Orders',
      value: analytics?.totalOrders?.toLocaleString() || '0',
      icon: ShoppingBag,
      change: '+8.2%',
      positive: true,
      color: 'text-blue-500 bg-blue-500/10',
    },
    {
      label: 'Avg Order Value',
      value: analytics?.totalOrders > 0 ? formatPrice((analytics.totalRevenue || 0) / analytics.totalOrders) : '$0',
      icon: TrendingUp,
      change: '+3.1%',
      positive: true,
      color: 'text-purple-500 bg-purple-500/10',
    },
    {
      label: 'Top Products',
      value: analytics?.topProducts?.length || '0',
      icon: Package,
      change: 'This month',
      positive: null,
      color: 'text-orange-500 bg-orange-500/10',
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Last 30 days overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{isLoading ? '...' : stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <div className={`flex items-center gap-1 mt-3 text-xs font-semibold ${stat.positive === true ? 'text-green-500' : stat.positive === false ? 'text-red-500' : 'text-gray-400'}`}>
              {stat.positive === true && <ArrowUpRight className="w-3.5 h-3.5" />}
              {stat.positive === false && <ArrowDownRight className="w-3.5 h-3.5" />}
              {stat.change}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid xl:grid-cols-3 gap-5 mb-8">
        {/* Revenue chart */}
        <div className="xl:col-span-2 bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-6">Revenue (Last 30 Days)</h2>
          {analytics?.dailyRevenue?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={analytics.dailyRevenue}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff3e00" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff3e00" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="_id" tick={{ fontSize: 11, fill: '#888' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#888' }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip
                  contentStyle={{ background: '#111', border: '1px solid #222', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(value: number) => [formatPrice(value), 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#ff3e00" strokeWidth={2} fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-56 flex items-center justify-center text-gray-400 text-sm">No data available</div>
          )}
        </div>

        {/* Top products */}
        <div className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-5">Top Products</h2>
          {analytics?.topProducts?.length > 0 ? (
            <div className="space-y-4">
              {analytics.topProducts.slice(0, 5).map((p: { title: string; revenue: number; unitsSold: number }, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{p.title}</p>
                    <p className="text-xs text-gray-400">{p.unitsSold} sold</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{formatPrice(p.revenue)}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">No data</div>
          )}
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-white dark:bg-dark-950 border border-gray-100 dark:border-white/5 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900 dark:text-white">Recent Orders</h2>
          <a href="/admin/orders" className="text-sm text-brand-500 hover:text-brand-600 font-medium">View All</a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/5">
                {['Order', 'Customer', 'Date', 'Total', 'Status'].map(h => (
                  <th key={h} className="text-left pb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide pr-6">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/[0.02]">
              {recentOrders?.data?.map((order: { _id: string; orderNumber: string; user: { name?: string } | string; createdAt: string; totalPrice: number; orderStatus: string }) => (
                <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td className="py-3 pr-6">
                    <a href={`/admin/orders?id=${order._id}`} className="text-sm font-mono font-medium text-brand-500 hover:underline">
                      #{order.orderNumber}
                    </a>
                  </td>
                  <td className="py-3 pr-6 text-sm text-gray-600 dark:text-gray-400">
                    {typeof order.user === 'object' ? order.user?.name : 'N/A'}
                  </td>
                  <td className="py-3 pr-6 text-sm text-gray-400">{formatDate(order.createdAt, { month: 'short', day: 'numeric' })}</td>
                  <td className="py-3 pr-6 text-sm font-semibold text-gray-900 dark:text-white">{formatPrice(order.totalPrice)}</td>
                  <td className="py-3">
                    <span className={`badge text-xs capitalize ${
                      order.orderStatus === 'delivered' ? 'bg-green-500/10 text-green-500' :
                      order.orderStatus === 'cancelled' ? 'bg-red-500/10 text-red-500' :
                      order.orderStatus === 'shipped' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-yellow-500/10 text-yellow-500'
                    }`}>
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
              {!recentOrders?.data?.length && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-gray-400">No orders yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
