import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchOrderById,
  cancelCustomerOrder,
} from '../features/orders/orderSlice';
import { LoadingSpinner } from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Modal from '../components/Modal';
import Button from '../components/Button';
import toast from 'react-hot-toast';
import {
  FiArrowLeft,
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiMapPin,
  FiCreditCard,
  FiAlertTriangle,
} from 'react-icons/fi';

const ORDER_STEPS = [
  { key: 'pending', label: 'Order Placed', desc: 'Received & logged' },
  { key: 'confirmed', label: 'Confirmed', desc: 'Payment verified' },
  { key: 'processing', label: 'Processing', desc: 'Packing in warehouse' },
  { key: 'shipped', label: 'In Transit', desc: 'Handed to courier' },
  { key: 'delivered', label: 'Delivered', desc: 'Safely arrived' },
];

const OrderDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentOrder, isLoading, isError, message } = useSelector(
    (state) => state.orders
  );

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    dispatch(fetchOrderById(id));
  }, [dispatch, id]);

  const handleCancelOrder = async () => {
    setIsCancelling(true);
    const res = await dispatch(
      cancelCustomerOrder({
        id: currentOrder._id,
        reason: cancelReason || 'Cancelled by customer',
      })
    );
    setIsCancelling(false);

    if (!res.error) {
      toast.success('Order cancelled successfully.');
      setIsCancelModalOpen(false);
    } else {
      toast.error(res.payload || 'Failed to cancel order.');
    }
  };

  if (isLoading || !currentOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 space-y-4">
        <ErrorMessage message={message || 'Order could not be loaded.'} />
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white text-xs font-semibold rounded-xl"
        >
          <FiArrowLeft /> Back to Orders
        </Link>
      </div>
    );
  }

  const isCancelled = currentOrder.orderStatus === 'cancelled';
  const isDelivered = currentOrder.orderStatus === 'delivered';
  const isEligibleToCancel = !['shipped', 'delivered', 'cancelled'].includes(
    currentOrder.orderStatus
  );

  const getStepIndex = (status) => {
    switch (status) {
      case 'pending':
        return 0;
      case 'confirmed':
        return 1;
      case 'processing':
        return 2;
      case 'shipped':
        return 3;
      case 'delivered':
        return 4;
      default:
        return 0;
    }
  };

  const currentStepIdx = getStepIndex(currentOrder.orderStatus);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Top Bar: Back & Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div className="flex items-center gap-4">
          <Link
            to="/orders"
            className="p-2 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-neutral-900 font-heading">
                Order #{currentOrder._id}
              </h1>
              {isCancelled ? (
                <span className="bg-rose-50 text-rose-700 font-bold px-2.5 py-0.5 rounded-full text-xs uppercase">
                  Cancelled
                </span>
              ) : isDelivered ? (
                <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full text-xs uppercase">
                  Delivered
                </span>
              ) : (
                <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-0.5 rounded-full text-xs uppercase">
                  {currentOrder.orderStatus}
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Placed on {new Date(currentOrder.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {isEligibleToCancel && (
          <Button
            variant="outline"
            onClick={() => setIsCancelModalOpen(true)}
            className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300 text-xs font-semibold py-2 px-4 rounded-xl cursor-pointer"
          >
            Cancel Order
          </Button>
        )}
      </div>

      {/* Interactive Fulfillment Stepper */}
      {!isCancelled ? (
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-neutral-900 font-heading uppercase tracking-wider">
            Order Progress
          </h2>

          <div className="relative">
            <div className="hidden sm:block absolute top-1/2 left-6 right-6 -translate-y-1/2 h-0.5 bg-neutral-200 -z-0" />
            <div
              className="hidden sm:block absolute top-1/2 left-6 -translate-y-1/2 h-0.5 bg-indigo-600 -z-0 transition-all duration-500"
              style={{
                width: `${(currentStepIdx / (ORDER_STEPS.length - 1)) * 100}%`,
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
              {ORDER_STEPS.map((step, idx) => {
                const isPassed = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <div
                    key={step.key}
                    className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2"
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors shrink-0 shadow-sm ${
                        isPassed
                          ? 'bg-indigo-600 text-white'
                          : 'bg-neutral-100 text-neutral-400 border border-neutral-200'
                      } ${isCurrent ? 'ring-4 ring-indigo-100' : ''}`}
                    >
                      {isPassed ? <FiCheckCircle className="w-4 h-4" /> : idx + 1}
                    </div>
                    <div>
                      <p
                        className={`text-xs font-bold ${
                          isPassed ? 'text-neutral-900' : 'text-neutral-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-[10px] text-neutral-400 hidden sm:block">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 sm:p-8 flex items-center gap-4 text-rose-900">
          <FiXCircle className="w-8 h-8 text-rose-600 shrink-0" />
          <div className="text-xs">
            <h3 className="font-bold text-sm text-rose-900">
              This order has been cancelled
            </h3>
            <p className="mt-0.5 text-rose-700">
              Cancelled on{' '}
              {currentOrder.cancelledAt
                ? new Date(currentOrder.cancelledAt).toLocaleString()
                : 'N/A'}
              . Product stock has been restored.
            </p>
          </div>
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Ordered Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-neutral-900 font-heading pb-3 border-b border-neutral-100">
              Items Ordered ({currentOrder.items?.length || 0})
            </h3>

            <div className="divide-y divide-neutral-100">
              {currentOrder.items?.map((item, idx) => (
                <div
                  key={idx}
                  className="py-4 first:pt-0 last:pb-0 flex items-center gap-4 text-xs"
                >
                  <img
                    src={
                      item.image ||
                      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'
                    }
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover bg-neutral-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${item.product?._id || item.product}`}
                      className="font-bold text-neutral-900 text-sm hover:text-indigo-600 transition-colors truncate block"
                    >
                      {item.name}
                    </Link>
                    <p className="text-neutral-500 mt-1">
                      Quantity: {item.quantity} × ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <span className="font-black text-neutral-900 text-sm">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery & Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Delivery Address */}
            <div className="bg-white rounded-3xl border border-neutral-200/80 p-5 shadow-sm space-y-2 text-xs">
              <h4 className="font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-neutral-100">
                <FiMapPin className="text-indigo-600" /> Delivery Address
              </h4>
              <p className="font-bold text-neutral-900">
                {currentOrder.shippingAddress?.fullName}
              </p>
              <p className="text-neutral-500">
                {currentOrder.shippingAddress?.street}
              </p>
              <p className="text-neutral-500">
                {currentOrder.shippingAddress?.city},{' '}
                {currentOrder.shippingAddress?.state}{' '}
                {currentOrder.shippingAddress?.postalCode}
              </p>
              <p className="text-neutral-500">
                {currentOrder.shippingAddress?.country}
              </p>
              <p className="text-neutral-500 pt-1">
                Phone: {currentOrder.shippingAddress?.phone}
              </p>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-3xl border border-neutral-200/80 p-5 shadow-sm space-y-2 text-xs">
              <h4 className="font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-neutral-100">
                <FiCreditCard className="text-indigo-600" /> Payment Info
              </h4>
              <p className="font-semibold text-neutral-800">
                Method:{' '}
                <span className="uppercase font-bold text-neutral-900">
                  {currentOrder.payment?.method === 'stripe'
                    ? 'Credit / Debit Card (Stripe)'
                    : 'Pay on Delivery'}
                </span>
              </p>
              <p className="text-neutral-600">
                Status:{' '}
                <span className="font-bold uppercase text-indigo-600">
                  {currentOrder.payment?.status}
                </span>
              </p>
              {currentOrder.payment?.paidAt && (
                <p className="text-neutral-400">
                  Paid on {new Date(currentOrder.payment.paidAt).toLocaleString()}
                </p>
              )}
              {currentOrder.notes && (
                <p className="text-neutral-500 italic pt-1 border-t border-neutral-100">
                  Notes: "{currentOrder.notes}"
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Authoritative Price Breakdown */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-4 text-xs">
            <h3 className="text-sm font-bold text-neutral-900 font-heading pb-3 border-b border-neutral-100">
              Payment Summary
            </h3>

            <div className="space-y-2.5">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-bold text-neutral-900">
                  ${currentOrder.subtotal?.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span className="font-bold text-neutral-900">
                  {currentOrder.shippingCost === 0 ? (
                    <span className="text-emerald-600 font-bold uppercase">
                      Free
                    </span>
                  ) : (
                    `$${currentOrder.shippingCost?.toFixed(2)}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Estimated Tax (8%)</span>
                <span className="font-bold text-neutral-900">
                  ${currentOrder.tax?.toFixed(2)}
                </span>
              </div>
              {currentOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span className="font-bold">
                    -${currentOrder.discount?.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="pt-3 border-t border-neutral-200 flex justify-between items-baseline">
                <span className="text-sm font-bold text-neutral-900">Total</span>
                <span className="text-2xl font-black text-neutral-900 font-heading">
                  ${currentOrder.totalPrice?.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Order Confirmation Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Order Confirmation"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-amber-900">
            <FiAlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p>
              Are you sure you want to cancel Order <strong>#{currentOrder._id}</strong>? Any reserved items will be returned to inventory.
            </p>
          </div>

          <div>
            <label className="block font-bold text-neutral-700 mb-1 uppercase tracking-wider">
              Reason for Cancellation (Optional)
            </label>
            <textarea
              rows="3"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g., Ordered wrong size, changed mind..."
              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsCancelModalOpen(false)}
              className="text-xs"
            >
              Keep Order
            </Button>
            <Button
              onClick={handleCancelOrder}
              isLoading={isCancelling}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrderDetails;
