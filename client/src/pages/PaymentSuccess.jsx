import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { clearCart } from '../features/cart/cartSlice';
import paymentService from '../services/paymentService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { FiCheckCircle, FiPackage, FiArrowRight } from 'react-icons/fi';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  const sessionId = searchParams.get('session_id');
  const orderId = searchParams.get('order_id');

  const [isLoading, setIsLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const finalizePayment = async () => {
      if (!sessionId) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await paymentService.verifyPayment(sessionId, orderId);
        setOrder(res.data?.order || null);
        dispatch(clearCart());
        setIsLoading(false);
      } catch (err) {
        setIsLoading(false);
        setError(err.response?.data?.message || 'Failed to verify payment session.');
      }
    };

    finalizePayment();
  }, [sessionId, orderId, dispatch]);

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-28 text-center space-y-4">
        <LoadingSpinner size="lg" />
        <h2 className="text-xl font-bold text-neutral-900 font-heading">
          Confirming Payment...
        </h2>
        <p className="text-xs text-neutral-500">
          Communicating with Stripe to verify your transaction. Please do not refresh.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <ErrorMessage message={error} />
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white text-xs font-semibold rounded-xl"
        >
          Check Order Status
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6 animate-fade-in">
      <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
        <FiCheckCircle className="w-10 h-10" />
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
          Payment Successful
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 font-heading mt-3">
          Your Payment Has Been Processed!
        </h1>
        <p className="text-sm text-neutral-500 mt-2">
          A receipt has been recorded and an email notification has been dispatched.
        </p>
      </div>

      {/* Order Summary Receipt */}
      {order && (
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 sm:p-8 text-left space-y-4 shadow-sm">
          <div className="flex flex-wrap justify-between items-center pb-3 border-b border-neutral-100 text-xs text-neutral-500">
            <span>
              Order ID: <strong className="text-neutral-900 font-bold">#{order._id}</strong>
            </span>
            <span className="text-emerald-700 font-bold uppercase">
              Payment Status: {order.payment?.status || 'Paid'}
            </span>
          </div>

          <div className="divide-y divide-neutral-100 text-xs">
            {order.items?.map((item, idx) => (
              <div key={idx} className="py-2.5 first:pt-0 flex justify-between items-center">
                <div>
                  <p className="font-bold text-neutral-900">{item.name}</p>
                  <p className="text-neutral-400">Qty: {item.quantity}</p>
                </div>
                <span className="font-bold text-neutral-900">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-neutral-100 flex justify-between items-baseline">
            <span className="text-sm font-bold text-neutral-900">Total Charged</span>
            <span className="text-2xl font-black text-neutral-900 font-heading">
              ${order.totalPrice.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
        >
          <FiPackage className="w-4 h-4" /> View My Orders
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50 text-xs font-semibold rounded-xl shadow-sm transition-all"
        >
          Continue Shopping <FiArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;
