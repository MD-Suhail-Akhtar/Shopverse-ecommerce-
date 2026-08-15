import React from 'react';
import { Link } from 'react-router-dom';
import { FiXCircle, FiShoppingCart, FiArrowLeft } from 'react-icons/fi';

const PaymentCancel = () => {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center space-y-6 animate-fade-in">
      <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
        <FiXCircle className="w-10 h-10" />
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-100 px-3 py-1 rounded-full">
          Transaction Cancelled
        </span>
        <h1 className="text-3xl font-black text-neutral-900 font-heading mt-3">
          Payment Was Not Completed
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 mt-2">
          Your card was not charged. The items remain safely stored in your shopping bag if you would like to try again.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
        <Link
          to="/checkout"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
        >
          <FiShoppingCart className="w-4 h-4" /> Return to Checkout
        </Link>
        <Link
          to="/cart"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50 text-xs font-semibold rounded-xl shadow-sm transition-all"
        >
          <FiArrowLeft className="w-4 h-4" /> Review Cart
        </Link>
      </div>
    </div>
  );
};

export default PaymentCancel;
