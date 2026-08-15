import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAllOrders,
  updateAdminOrderStatus,
} from '../../features/orders/orderSlice';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import toast from 'react-hot-toast';
import {
  FiShoppingBag,
  FiSearch,
  FiFilter,
  FiCheckCircle,
  FiClock,
  FiTruck,
  FiXCircle,
  FiEdit,
  FiEye,
  FiDollarSign,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';

const statusBadge = (status) => {
  switch (status) {
    case 'delivered':
      return (
        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-md text-[11px] uppercase">
          <FiCheckCircle className="w-3 h-3" /> Delivered
        </span>
      );
    case 'shipped':
      return (
        <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-md text-[11px] uppercase">
          <FiTruck className="w-3 h-3" /> Shipped
        </span>
      );
    case 'processing':
      return (
        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-md text-[11px] uppercase">
          <FiClock className="w-3 h-3" /> Processing
        </span>
      );
    case 'confirmed':
      return (
        <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded-md text-[11px] uppercase">
          <FiCheckCircle className="w-3 h-3" /> Confirmed
        </span>
      );
    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-md text-[11px] uppercase">
          <FiXCircle className="w-3 h-3" /> Cancelled
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-md text-[11px] uppercase">
          <FiClock className="w-3 h-3" /> Pending
        </span>
      );
  }
};

const paymentBadge = (status) => {
  switch (status) {
    case 'paid':
      return (
        <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
          Paid
        </span>
      );
    case 'refunded':
      return (
        <span className="bg-neutral-200 text-neutral-800 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
          Refunded
        </span>
      );
    case 'failed':
      return (
        <span className="bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
          Failed
        </span>
      );
    default:
      return (
        <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
          Pending
        </span>
      );
  }
};

const AdminOrders = () => {
  const dispatch = useDispatch();
  const { allOrders, meta, isLoading, isError, message } = useSelector(
    (state) => state.orders
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Selected Order for Edit / View Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [newOrderStatus, setNewOrderStatus] = useState('');
  const [newPaymentStatus, setNewPaymentStatus] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadOrders = () => {
    dispatch(
      fetchAllOrders({
        page: currentPage,
        search: searchTerm,
        status: selectedStatus,
        paymentStatus: selectedPaymentStatus,
      })
    );
  };

  useEffect(() => {
    loadOrders();
  }, [dispatch, currentPage, selectedStatus, selectedPaymentStatus]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    loadOrders();
  };

  const handleOpenUpdate = (order) => {
    setSelectedOrder(order);
    setNewOrderStatus(order.orderStatus);
    setNewPaymentStatus(order.payment?.status || 'pending');
    setOrderNotes(order.notes || '');
    setIsUpdateModalOpen(true);
  };

  const handleOpenDetails = (order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  const handleSaveStatus = async () => {
    if (!selectedOrder) return;
    setIsUpdating(true);

    const res = await dispatch(
      updateAdminOrderStatus({
        id: selectedOrder._id,
        statusData: {
          orderStatus: newOrderStatus,
          paymentStatus: newPaymentStatus,
          notes: orderNotes,
        },
      })
    );

    setIsUpdating(false);

    if (!res.error) {
      toast.success('Order status updated successfully.');
      setIsUpdateModalOpen(false);
      loadOrders();
    } else {
      toast.error(res.payload || 'Failed to update order.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
            Order Fulfillment
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Manage customer orders, update tracking statuses, and process refunds.
          </p>
        </div>
      </div>

      {isError && <ErrorMessage message={message} />}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Form */}
          <form onSubmit={handleSearch} className="w-full md:w-96 relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by order ID, name, email..."
              className="w-full pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </form>

          {/* Status Filters */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-700 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="all">All Order Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={selectedPaymentStatus}
              onChange={(e) => {
                setSelectedPaymentStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-700 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="all">All Payment Statuses</option>
              <option value="pending">Pending Payment</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : allOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50/80 text-neutral-400 font-bold uppercase tracking-wider border-b border-neutral-100">
                <tr>
                  <th className="py-3.5 px-6">Order ID</th>
                  <th className="py-3.5 px-6">Customer</th>
                  <th className="py-3.5 px-6">Items</th>
                  <th className="py-3.5 px-6">Total</th>
                  <th className="py-3.5 px-6">Payment</th>
                  <th className="py-3.5 px-6">Order Status</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {allOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="py-4 px-6 font-bold text-neutral-900">
                      #{order._id.slice(-6)}
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-bold text-neutral-900">
                        {order.shippingAddress?.fullName || order.user?.name || 'Customer'}
                      </p>
                      <p className="text-neutral-400 text-[11px]">
                        {order.shippingAddress?.email || order.user?.email}
                      </p>
                    </td>
                    <td className="py-4 px-6 font-semibold text-neutral-700">
                      {order.items?.reduce((s, i) => s + i.quantity, 0)} items
                    </td>
                    <td className="py-4 px-6 font-black text-neutral-900">
                      ${order.totalPrice?.toFixed(2)}
                    </td>
                    <td className="py-4 px-6">
                      {paymentBadge(order.payment?.status)}
                    </td>
                    <td className="py-4 px-6">
                      {statusBadge(order.orderStatus)}
                    </td>
                    <td className="py-4 px-6 text-neutral-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right space-x-1">
                      <button
                        onClick={() => handleOpenDetails(order)}
                        className="p-1.5 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <FiEye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenUpdate(order)}
                        className="p-1.5 text-neutral-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="Update Status"
                      >
                        <FiEdit className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center space-y-2">
            <FiShoppingBag className="w-8 h-8 text-neutral-300 mx-auto" />
            <p className="font-bold text-neutral-900 text-sm">No orders found</p>
            <p className="text-xs text-neutral-500">
              Try adjusting your search criteria or status filters.
            </p>
          </div>
        )}

        {/* Pagination Footer */}
        {meta?.pages > 1 && (
          <div className="px-6 py-4 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
            <span>
              Showing {allOrders.length} of {meta.total} orders
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="p-1.5 rounded-lg border border-neutral-200 disabled:opacity-30 cursor-pointer hover:bg-neutral-50"
              >
                <FiChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-neutral-900">
                {currentPage} / {meta.pages}
              </span>
              <button
                disabled={currentPage >= meta.pages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-neutral-200 disabled:opacity-30 cursor-pointer hover:bg-neutral-50"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Order Status Modal */}
      <Modal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        title={`Update Order #${selectedOrder?._id}`}
      >
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                Order Fulfillment Status
              </label>
              <select
                value={newOrderStatus}
                onChange={(e) => setNewOrderStatus(e.target.value)}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled (Restores Inventory)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                Payment Status
              </label>
              <select
                value={newPaymentStatus}
                onChange={(e) => setNewPaymentStatus(e.target.value)}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="refunded">Refunded</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                Admin Notes
              </label>
              <textarea
                rows="2"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Tracking details or reason for update..."
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsUpdateModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveStatus}
                isLoading={isUpdating}
                className="text-xs font-semibold"
              >
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* View Order Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Order Details #${selectedOrder?._id}`}
      >
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div className="bg-neutral-50 p-3 rounded-xl space-y-1">
              <p className="font-bold text-neutral-900">
                Customer: {selectedOrder.shippingAddress?.fullName}
              </p>
              <p className="text-neutral-500">
                Email: {selectedOrder.shippingAddress?.email} | Phone: {selectedOrder.shippingAddress?.phone}
              </p>
              <p className="text-neutral-500">
                Address: {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.postalCode} ({selectedOrder.shippingAddress?.country})
              </p>
            </div>

            <div className="divide-y divide-neutral-100 max-h-48 overflow-y-auto">
              {selectedOrder.items?.map((it, idx) => (
                <div key={idx} className="py-2 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-neutral-900">{it.name}</p>
                    <p className="text-neutral-400">Qty: {it.quantity} × ${it.price?.toFixed(2)}</p>
                  </div>
                  <span className="font-bold text-neutral-900">
                    ${(it.price * it.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-neutral-100 flex justify-between font-black text-sm text-neutral-900">
              <span>Total Price</span>
              <span>${selectedOrder.totalPrice?.toFixed(2)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminOrders;
