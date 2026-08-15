import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import paymentService from '../services/paymentService';
import { placeOrder } from '../features/orders/orderSlice';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import toast from 'react-hot-toast';
import {
  FiShield,
  FiArrowLeft,
  FiTruck,
  FiCheckCircle,
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiLock,
  FiCreditCard,
} from 'react-icons/fi';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(6, 'Please enter a valid contact phone number'),
  street: z.string().min(3, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State or province is required'),
  postalCode: z.string().min(3, 'Postal / ZIP code is required'),
  country: z.string().min(2, 'Country is required'),
  paymentMethod: z.enum(['cod', 'stripe']),
  notes: z.string().optional(),
});

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { items, subtotal, shippingCost, tax, total } = useSelector(
    (state) => state.cart
  );
  const { isLoading: isOrderLoading, isError, message } = useSelector(
    (state) => state.orders
  );

  const [isStripeLoading, setIsStripeLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      postalCode: user?.address?.postalCode || '',
      country: user?.address?.country || 'United States',
      paymentMethod: 'stripe',
      notes: '',
    },
  });

  const selectedPayment = watch('paymentMethod');

  const onSubmit = async (formData) => {
    if (items.length === 0) {
      toast.error('Your cart is empty.');
      navigate('/cart');
      return;
    }

    const shippingAddress = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      street: formData.street,
      city: formData.city,
      state: formData.state,
      postalCode: formData.postalCode,
      country: formData.country,
    };

    // If Stripe payment is selected, create checkout session and redirect to Stripe
    if (formData.paymentMethod === 'stripe') {
      setIsStripeLoading(true);
      try {
        const sessionRes = await paymentService.createCheckoutSession({
          shippingAddress,
          items: items.map((i) => ({
            product: i.product?._id || i.product || i._id,
            name: i.name,
            quantity: i.quantity,
          })),
          notes: formData.notes || '',
        });

        if (sessionRes.data?.url) {
          toast.loading('Redirecting to secure Stripe Checkout...');
          window.location.href = sessionRes.data.url;
        } else {
          toast.error('Failed to initialize Stripe payment session.');
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Stripe initialization failed.');
      } finally {
        setIsStripeLoading(false);
      }
      return;
    }

    // Direct / Cash on Delivery payment flow
    const payload = {
      shippingAddress,
      paymentMethod: 'cod',
      notes: formData.notes || '',
      items: items.map((i) => ({
        product: i.product?._id || i.product || i._id,
        name: i.name,
        quantity: i.quantity,
      })),
    };

    const result = await dispatch(placeOrder(payload));

    if (!result.error) {
      toast.success('Order placed successfully!');
      setOrderSuccess(result.payload);
    } else {
      toast.error(result.payload || 'Failed to place order.');
    }
  };

  // Order Confirmation Success View
  if (orderSuccess) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6 animate-fade-in">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
          <FiCheckCircle className="w-10 h-10" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            Order Confirmed
          </span>
          <h1 className="text-3xl font-black text-neutral-900 font-heading mt-3">
            Thank you for your purchase!
          </h1>
          <p className="text-sm text-neutral-500 mt-2">
            Your order <code className="font-bold text-neutral-800">#{orderSuccess._id}</code> has been received and is being processed.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 text-left space-y-4 shadow-sm">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-100 text-xs text-neutral-500 font-medium">
            <span>Placed on: {new Date(orderSuccess.createdAt).toLocaleString()}</span>
            <span className="font-bold uppercase text-indigo-600">
              Status: {orderSuccess.orderStatus}
            </span>
          </div>

          <div className="space-y-3">
            {orderSuccess.items?.map((it, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-neutral-900">{it.name}</p>
                  <p className="text-neutral-500">Qty: {it.quantity}</p>
                </div>
                <span className="font-bold text-neutral-900">
                  ${(it.price * it.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-neutral-100 flex justify-between items-baseline">
            <span className="text-sm font-bold text-neutral-900">Total Paid / Due</span>
            <span className="text-2xl font-black text-neutral-900 font-heading">
              ${orderSuccess.totalPrice.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/orders"
            className="px-6 py-3 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
          >
            View All My Orders
          </Link>
          <Link
            to="/products"
            className="px-6 py-3 bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50 text-xs font-semibold rounded-xl shadow-sm transition-all"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-2xl font-bold text-neutral-900 font-heading">
          Your Cart is Empty
        </h2>
        <p className="text-xs text-neutral-500">
          You need at least one item in your shopping bag to proceed with checkout.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl shadow-sm"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 pb-4 border-b border-neutral-200">
        <Link
          to="/cart"
          className="p-2 rounded-xl bg-white border border-neutral-200 text-neutral-600 hover:text-neutral-900"
          aria-label="Back to Cart"
        >
          <FiArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-heading">
            Secure Checkout
          </h1>
          <p className="text-xs text-neutral-500">
            Please enter your delivery destination and confirm order details.
          </p>
        </div>
      </div>

      {isError && <ErrorMessage message={message} />}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Customer & Shipping Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* 1. Customer & Delivery Address */}
            <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <h2 className="text-base font-bold text-neutral-900 font-heading flex items-center gap-2">
                  <FiTruck className="text-indigo-600" /> Delivery Address
                </h2>
                <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                  Step 1 of 2
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <input
                      type="text"
                      {...register('fullName')}
                      placeholder="Jane Doe"
                      className={`w-full pl-10 pr-3 py-2.5 bg-neutral-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.fullName
                          ? 'border-rose-400 focus:ring-rose-500/20'
                          : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="jane@example.com"
                      className={`w-full pl-10 pr-3 py-2.5 bg-neutral-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.email
                          ? 'border-rose-400 focus:ring-rose-500/20'
                          : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                    Phone Number
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <input
                      type="tel"
                      {...register('phone')}
                      placeholder="+1 (555) 019-2834"
                      className={`w-full pl-10 pr-3 py-2.5 bg-neutral-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? 'border-rose-400 focus:ring-rose-500/20'
                          : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                    Street Address
                  </label>
                  <div className="relative">
                    <FiMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <input
                      type="text"
                      {...register('street')}
                      placeholder="742 Evergreen Terrace, Apt 4B"
                      className={`w-full pl-10 pr-3 py-2.5 bg-neutral-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                        errors.street
                          ? 'border-rose-400 focus:ring-rose-500/20'
                          : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    />
                  </div>
                  {errors.street && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.street.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                    City
                  </label>
                  <input
                    type="text"
                    {...register('city')}
                    placeholder="Springfield"
                    className={`w-full px-3.5 py-2.5 bg-neutral-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                      errors.city
                        ? 'border-rose-400 focus:ring-rose-500/20'
                        : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                    }`}
                  />
                  {errors.city && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                    State / Province
                  </label>
                  <input
                    type="text"
                    {...register('state')}
                    placeholder="OR"
                    className={`w-full px-3.5 py-2.5 bg-neutral-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                      errors.state
                        ? 'border-rose-400 focus:ring-rose-500/20'
                        : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                    }`}
                  />
                  {errors.state && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.state.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                    Postal / ZIP Code
                  </label>
                  <input
                    type="text"
                    {...register('postalCode')}
                    placeholder="97477"
                    className={`w-full px-3.5 py-2.5 bg-neutral-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                      errors.postalCode
                        ? 'border-rose-400 focus:ring-rose-500/20'
                        : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                    }`}
                  />
                  {errors.postalCode && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.postalCode.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1.5 uppercase tracking-wider">
                    Country
                  </label>
                  <input
                    type="text"
                    {...register('country')}
                    placeholder="United States"
                    className={`w-full px-3.5 py-2.5 bg-neutral-50 border rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${
                      errors.country
                        ? 'border-rose-400 focus:ring-rose-500/20'
                        : 'border-neutral-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                    }`}
                  />
                  {errors.country && (
                    <p className="text-rose-600 text-[11px] mt-1">
                      {errors.country.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Payment Method Selector */}
            <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <h2 className="text-base font-bold text-neutral-900 font-heading flex items-center gap-2">
                  <FiLock className="text-indigo-600" /> Payment Options
                </h2>
                <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                  Step 2 of 2
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Option 1: Cash on Delivery / Direct Checkout */}
                <label
                  className={`p-4 rounded-2xl border-2 flex items-start gap-3 cursor-pointer transition-all ${
                    selectedPayment === 'cod'
                      ? 'border-indigo-600 bg-indigo-50/50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <input
                    type="radio"
                    value="cod"
                    {...register('paymentMethod')}
                    className="mt-0.5 text-indigo-600"
                  />
                  <div>
                    <span className="font-bold text-neutral-900 block">
                      Direct Checkout / Pay on Delivery
                    </span>
                    <span className="text-neutral-500 text-[11px]">
                      Place order instantly without credit card.
                    </span>
                  </div>
                </label>

                {/* Option 2: Stripe Online Card Payment */}
                <label
                  className={`p-4 rounded-2xl border-2 flex items-start gap-3 cursor-pointer transition-all ${
                    selectedPayment === 'stripe'
                      ? 'border-indigo-600 bg-indigo-50/50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <input
                    type="radio"
                    value="stripe"
                    {...register('paymentMethod')}
                    className="mt-0.5 text-indigo-600"
                  />
                  <div>
                    <span className="font-bold text-neutral-900 flex items-center gap-1.5">
                      <FiCreditCard className="text-indigo-600" /> Credit / Debit Card
                    </span>
                    <span className="text-neutral-500 text-[11px]">
                      Stripe Gateway integration (Phase 9).
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Col: Authoritative Order Summary */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 shadow-sm space-y-6 sticky top-24">
              <h3 className="text-base font-bold text-neutral-900 font-heading pb-3 border-b border-neutral-100 flex items-center justify-between">
                <span>Order Summary</span>
                <span className="text-xs font-semibold text-neutral-500">
                  {items.reduce((s, i) => s + i.quantity, 0)} items
                </span>
              </h3>

              {/* Items List Mini */}
              <div className="max-h-60 overflow-y-auto space-y-3 pr-1 divide-y divide-neutral-100">
                {items.map((item) => {
                  const effectivePrice =
                    item.discountPrice > 0 && item.discountPrice < item.price
                      ? item.discountPrice
                      : item.price;
                  const lineTotal = effectivePrice * item.quantity;

                  return (
                    <div
                      key={item.product?._id || item.product || item._id}
                      className="pt-3 first:pt-0 flex items-center gap-3 text-xs"
                    >
                      <img
                        src={
                          item.image ||
                          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'
                        }
                        alt={item.name}
                        className="w-11 h-11 rounded-lg object-cover bg-neutral-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-neutral-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-neutral-400">Qty: {item.quantity}</p>
                      </div>
                      <span className="font-bold text-neutral-900">
                        ${lineTotal.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Pricing Breakdown */}
              <div className="space-y-2.5 pt-4 border-t border-neutral-100 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-neutral-900">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping</span>
                  <span className="font-bold text-neutral-900">
                    {shippingCost === 0 ? (
                      <span className="text-emerald-600 font-bold uppercase">
                        Free
                      </span>
                    ) : (
                      `$${shippingCost.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-bold text-neutral-900">
                    ${tax.toFixed(2)}
                  </span>
                </div>
                <div className="pt-3 border-t border-neutral-200 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-neutral-900">
                    Final Total
                  </span>
                  <span className="text-2xl font-black text-neutral-900 font-heading">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                isLoading={isStripeLoading || isOrderLoading}
                className="w-full py-3.5 rounded-xl shadow-md text-sm font-semibold cursor-pointer"
              >
                {selectedPayment === 'stripe'
                  ? 'Proceed to Stripe Payment'
                  : 'Place Order Now'}
              </Button>

              <div className="pt-1 flex items-center justify-center gap-2 text-xs text-neutral-400">
                <FiShield className="text-indigo-600 w-4 h-4" />
                <span>256-Bit SSL Encrypted & Verified</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
