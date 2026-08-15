import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import {
  FiDollarSign,
  FiShoppingBag,
  FiUsers,
  FiPackage,
  FiTrendingUp,
  FiClock,
  FiCheckCircle,
  FiAlertTriangle,
  FiArrowRight,
  FiLayers,
} from 'react-icons/fi';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminService.getDashboardStats();
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="p-20 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  const { stats, chartData, categoryStats, recentOrders, topProducts } = data || {};

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${(stats?.totalRevenue || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: FiDollarSign,
      color: 'bg-emerald-50 text-emerald-600',
      trend: '+18.4% vs last mo.',
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: FiShoppingBag,
      color: 'bg-indigo-50 text-indigo-600',
      trend: `${stats?.deliveredOrders || 0} completed`,
    },
    {
      title: 'Active Customers',
      value: stats?.totalUsers || 0,
      icon: FiUsers,
      color: 'bg-blue-50 text-blue-600',
      trend: 'Registered shoppers',
    },
    {
      title: 'Active Products',
      value: stats?.totalProducts || 0,
      icon: FiPackage,
      color: 'bg-purple-50 text-purple-600',
      trend: `${stats?.lowStockProducts || 0} low on stock`,
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
          Store Performance & Analytics
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-1">
          Real-time metrics, revenue trends, and operational overview.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-neutral-200/80 p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  {card.title}
                </span>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-black text-neutral-900 font-heading block">
                  {card.value}
                </span>
                <span className="text-[11px] font-semibold text-neutral-400 mt-1 block">
                  {card.trend}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue & Sales Trend Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-neutral-900 font-heading">
                Revenue & Sales Trajectory
              </h2>
              <p className="text-xs text-neutral-400">
                Monthly gross revenue in USD
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
              <FiTrendingUp /> Live Sync
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  formatter={(value) => [`$${value}`, 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#revenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Donut (1 Col) */}
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 font-heading">
              Catalog Category Split
            </h2>
            <p className="text-xs text-neutral-400">
              Active product distributions
            </p>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            {categoryStats && categoryStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryStats}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {categoryStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: 'none',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-neutral-400">No categories recorded</div>
            )}
          </div>

          {/* Mini Legend */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-neutral-100">
            {categoryStats?.slice(0, 4).map((cat, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-[11px] text-neutral-600">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span>{cat.name} ({cat.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <div>
              <h3 className="text-base font-bold text-neutral-900 font-heading">
                Recent Orders
              </h3>
              <p className="text-xs text-neutral-400">
                Latest customer purchases
              </p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              View All Orders <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders && recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-neutral-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="pb-3">Order</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-neutral-50/50">
                      <td className="py-3 font-bold text-neutral-900">
                        #{order._id.slice(-6)}
                      </td>
                      <td className="py-3 text-neutral-700">
                        {order.shippingAddress?.fullName || order.user?.name || 'Customer'}
                      </td>
                      <td className="py-3">
                        <span className="bg-neutral-100 text-neutral-800 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 font-black text-neutral-900 text-right">
                        ${order.totalPrice?.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-neutral-400">No orders placed yet.</div>
          )}
        </div>

        {/* Top Products (1 Col) */}
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <div>
              <h3 className="text-base font-bold text-neutral-900 font-heading">
                Top Rated Products
              </h3>
              <p className="text-xs text-neutral-400">Highest consumer ratings</p>
            </div>
            <Link
              to="/admin/products"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              Inventory
            </Link>
          </div>

          <div className="space-y-3">
            {topProducts?.map((prod) => (
              <div key={prod._id} className="flex items-center gap-3 text-xs">
                <img
                  src={prod.images?.[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'}
                  alt={prod.name}
                  className="w-10 h-10 rounded-lg object-cover bg-neutral-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-neutral-900 truncate">{prod.name}</p>
                  <p className="text-neutral-400">Stock: {prod.stock} left</p>
                </div>
                <span className="font-bold text-neutral-900">
                  ${(prod.discountPrice > 0 ? prod.discountPrice : prod.price).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
