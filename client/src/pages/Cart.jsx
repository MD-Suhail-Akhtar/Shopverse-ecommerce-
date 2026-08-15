import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  updateCartItem,
  removeCartItem,
  clearUserCart,
} from '../features/cart/cartSlice';
import Button from '../components/Button';
import toast from 'react-hot-toast';
import {
  FiTrash2,
  FiPlus,
  FiMinus,
  FiArrowRight,
  FiShoppingBag,
  FiShield,
  FiTruck,
} from 'react-icons/fi';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, subtotal, shippingCost, tax, total, isLoading } = useSelector(
    (state) => state.cart
  );
  const { isAuthenticated } = useSelector((state) => state.auth);

  const freeShippingThreshold = 100;
  const progressToFreeShipping = Math.min(
    100,
    (subtotal / freeShippingThreshold) * 100
  );
  const amountNeededForFreeShipping = Math.max(
    0,
    freeShippingThreshold - subtotal
  );

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      toast('Please sign in to proceed to checkout', { icon: '🔒' });
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  const handleUpdateQuantity = (productId, newQuantity, maxStock) => {
    if (newQuantity > maxStock) {
      toast.error(`Only ${maxStock} units available in stock.`);
      return;
    }
    dispatch(updateCartItem({ productId, quantity: newQuantity }));
  };

  const handleRemove = (productId, name) => {
    dispatch(removeCartItem(productId));
    toast.success(`${name} removed from cart.`);
  };

  const handleClear = () => {
    dispatch(clearUserCart());
    toast.success('Shopping cart cleared.');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-md mx-auto text-center bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-sm space-y-4 animate-fade-in">
          <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto text-neutral-400">
            <FiShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 font-heading">
            Your Cart is Empty
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500">
            Looks like you haven't added any products to your bag yet. Explore our catalog to find what you need.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all"
          >
            Start Shopping <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Title & Clear Cart */}
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
            Shopping Bag
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            {items.reduce((sum, i) => sum + i.quantity, 0)} items in your cart
          </p>
        </div>
        <button
          onClick={handleClear}
          className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
        >
          Clear Bag
        </button>
      </div>

      {/* Free Shipping Banner */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-indigo-900">
          <span className="flex items-center gap-1.5">
            <FiTruck className="w-4 h-4 text-indigo-600" />
            {amountNeededForFreeShipping === 0
              ? '🎉 You qualified for FREE Standard Delivery!'
              : `Add $${amountNeededForFreeShipping.toFixed(2)} more for FREE Delivery`}
          </span>
          <span>{Math.round(progressToFreeShipping)}%</span>
        </div>
        <div className="w-full bg-indigo-200/60 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-indigo-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressToFreeShipping}%` }}
          />
        </div>
      </div>

      {/* Main Grid: Cart Items + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const pId = item.product?._id || item.product || item._id;
            const effectivePrice =
              item.discountPrice > 0 && item.discountPrice < item.price
                ? item.discountPrice
                : item.price;
            const lineTotal = effectivePrice * item.quantity;
            const maxStock = item.stock || 99;

            return (
              <div
                key={pId}
                className="bg-white rounded-2xl border border-neutral-200/80 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 shadow-sm"
              >
                {/* Product Image */}
                <Link
                  to={`/products/${item.slug || pId}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-neutral-100 overflow-hidden shrink-0"
                >
                  <img
                    src={
                      item.image ||
                      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'
                    }
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                {/* Details */}
                <div className="flex-1 text-center sm:text-left space-y-1">
                  {item.brand && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                      {item.brand}
                    </span>
                  )}
                  <Link
                    to={`/products/${item.slug || pId}`}
                    className="block text-sm sm:text-base font-semibold text-neutral-900 hover:text-indigo-600 transition-colors line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <div className="flex items-center justify-center sm:justify-start gap-2 text-xs">
                    <span className="font-bold text-neutral-900">
                      ${effectivePrice.toFixed(2)}
                    </span>
                    {item.discountPrice > 0 && (
                      <span className="text-neutral-400 line-through">
                        ${item.price.toFixed(2)}
                      </span>
                    )}
                  </div>
                  {item.stock && item.stock <= 5 && (
                    <p className="text-[11px] font-bold text-amber-600">
                      Only {item.stock} left in stock
                    </p>
                  )}
                </div>

                {/* Quantity Controls & Line Total */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-neutral-200 rounded-xl bg-neutral-50 overflow-hidden">
                    <button
                      onClick={() =>
                        handleUpdateQuantity(pId, item.quantity - 1, maxStock)
                      }
                      className="p-2 text-neutral-600 hover:bg-neutral-200/60 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <FiMinus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold text-neutral-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        handleUpdateQuantity(pId, item.quantity + 1, maxStock)
                      }
                      disabled={item.quantity >= maxStock}
                      className="p-2 text-neutral-600 hover:bg-neutral-200/60 disabled:opacity-30 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <FiPlus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[70px]">
                    <span className="text-sm font-bold text-neutral-900 block">
                      ${lineTotal.toFixed(2)}
                    </span>
                  </div>

                  <button
                    onClick={() => handleRemove(pId, item.name)}
                    className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    title="Remove item"
                    aria-label="Remove item"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Order Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-neutral-900 font-heading pb-3 border-b border-neutral-100">
              Order Summary
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-semibold text-neutral-900">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-neutral-600">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-neutral-900">
                  {shippingCost === 0 ? (
                    <span className="text-emerald-600 font-bold uppercase text-xs">
                      Free
                    </span>
                  ) : (
                    `$${shippingCost.toFixed(2)}`
                  )}
                </span>
              </div>

              <div className="flex justify-between text-neutral-600">
                <span>Estimated Tax (8%)</span>
                <span className="font-semibold text-neutral-900">
                  ${tax.toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t border-neutral-200 flex justify-between items-baseline">
                <span className="text-base font-bold text-neutral-900">Total</span>
                <span className="text-2xl font-black text-neutral-900 font-heading">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            <Button
              onClick={handleProceedToCheckout}
              isLoading={isLoading}
              className="w-full py-3.5 rounded-xl shadow-md text-sm font-semibold cursor-pointer"
            >
              Proceed to Checkout <FiArrowRight className="w-4 h-4 ml-1.5" />
            </Button>

            <div className="pt-2 border-t border-neutral-100 flex items-center justify-center gap-2 text-xs text-neutral-400">
              <FiShield className="text-indigo-600 w-4 h-4" />
              <span>Safe & Secure 256-Bit SSL Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
