import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyOrders } from '../features/orders/orderSlice';
import { LoadingSpinner } from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import {
  FiPackage,
  FiArrowRight,
  FiClock,
  FiCheckCircle,
  FiTruck,
  FiXCircle,
} from 'react-icons/fi';

const statusBadge = (status) => {
  switch (status) {
    case 'delivered':
      return (
        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-md text-[11px] uppercase">
          <FiCheckCircle className="w-3 h-3" /> Delivered
        </span>
      );
    case 'shipped':
      return (
        <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 font-bold px-2.5 py-0.5 rounded-md text-[11px] uppercase">
          <FiTruck className="w-3 h-3" /> Shipped
        </span>
      );
    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 font-bold px-2.5 py-0.5 rounded-md text-[11px] uppercase">
          <FiXCircle className="w-3 h-3" /> Cancelled
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 font-bold px-2.5 py-0.5 rounded-md text-[11px] uppercase">
          <FiClock className="w-3 h-3" /> Processing
        </span>
      );
  }
};

const Orders = () => {
  const dispatch = useDispatch();
  const { orders, isLoading, isError, message } = useSelector(
    (state) => state.orders
  );

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
          My Order History
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-1">
          Track fulfillment status, view order receipts, and manage deliveries.
        </p>
      </div>

      {isError && <ErrorMessage message={message} />}

      {isLoading ? (
        <div className="p-16 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Order Header Bar */}
              <div className="bg-neutral-50/80 px-6 py-4 border-b border-neutral-100 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <span className="text-neutral-400 block font-medium">Order Number</span>
                    <span className="font-bold text-neutral-900">#{order._id}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 block font-medium">Date Placed</span>
                    <span className="font-semibold text-neutral-800">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-400 block font-medium">Total Amount</span>
                    <span className="font-bold text-neutral-900">
                      ${order.totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {statusBadge(order.orderStatus)}
                </div>
              </div>

              {/* Order Items */}
              <div className="p-6 space-y-4">
                <div className="divide-y divide-neutral-100">
                  {order.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="py-3 first:pt-0 last:pb-0 flex items-center gap-4 text-xs"
                    >
                      <img
                        src={
                          item.image ||
                          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'
                        }
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover bg-neutral-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-neutral-900 text-sm truncate">
                          {item.name}
                        </h4>
                        <p className="text-neutral-500 mt-0.5">
                          Quantity: {item.quantity} × ${item.price.toFixed(2)}
                        </p>
                      </div>
                      <span className="font-bold text-neutral-900 text-sm">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Delivery Address Summary & View Details */}
                <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-neutral-500 gap-3">
                  <span>
                    Delivering to:{' '}
                    <strong className="text-neutral-800">
                      {order.shippingAddress?.fullName}
                    </strong>
                    , {order.shippingAddress?.city}, {order.shippingAddress?.country}
                  </span>

                  <Link
                    to={`/orders/${order._id}`}
                    className="inline-flex items-center gap-1.5 font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                  >
                    View Order Details <FiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-8 sm:p-16 text-center max-w-md mx-auto space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <FiPackage className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900 font-heading">
            No Orders Placed Yet
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500">
            You haven't completed any purchases yet. Your active orders and invoices will appear here.
          </p>
          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
            >
              Explore Catalog <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
