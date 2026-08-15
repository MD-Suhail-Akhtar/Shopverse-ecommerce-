import Order from '../models/Order.model.js';
import Product from '../models/Product.model.js';
import Cart from '../models/Cart.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import { ApiError } from '../middleware/error.middleware.js';
import mongoose from 'mongoose';

/**
 * @desc    Create new order from checkout
 * @route   POST /api/orders
 * @access  Private
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, items, paymentMethod = 'cod', notes = '' } = req.body;

  let orderItemsToProcess = [];

  if (Array.isArray(items) && items.length > 0) {
    orderItemsToProcess = items;
  } else {
    const userCart = await Cart.findOne({ user: req.user._id });
    if (!userCart || userCart.items.length === 0) {
      throw new ApiError(400, 'Your shopping cart is empty.');
    }
    orderItemsToProcess = userCart.items;
  }

  // 1. Authoritative verification of products, prices & inventory in MongoDB
  const verifiedOrderItems = [];
  let subtotal = 0;

  for (const item of orderItemsToProcess) {
    const productId = item.product?._id || item.product || item._id;
    const requestedQty = parseInt(item.quantity, 10) || 1;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      throw new ApiError(400, 'Invalid product ID encountered in order.');
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      throw new ApiError(
        400,
        `The product "${item.name || productId}" is no longer available.`
      );
    }

    if (product.stock < requestedQty) {
      throw new ApiError(
        400,
        `Insufficient inventory for "${product.name}". Only ${product.stock} units available (requested ${requestedQty}).`
      );
    }

    const effectivePrice =
      product.discountPrice > 0 && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

    subtotal += effectivePrice * requestedQty;

    verifiedOrderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      quantity: requestedQty,
      price: effectivePrice,
    });
  }

  // 2. Authoritative calculations
  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const shippingCost = roundedSubtotal > 100 ? 0 : 9.99;
  const tax = Math.round(roundedSubtotal * 0.08 * 100) / 100; // 8% sales tax
  const discount = 0;
  const totalPrice = Math.round((roundedSubtotal + shippingCost + tax - discount) * 100) / 100;

  // 3. Create the Order
  const order = await Order.create({
    user: req.user._id,
    items: verifiedOrderItems,
    shippingAddress,
    payment: {
      method: paymentMethod,
      status: 'pending',
    },
    subtotal: roundedSubtotal,
    shippingCost,
    tax,
    discount,
    totalPrice,
    orderStatus: 'pending',
    notes,
  });

  // 4. Deduct inventory from products
  for (const item of verifiedOrderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity },
    });
  }

  // 5. Clear the user's cart
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $set: { items: [], totalAmount: 0 } }
  );

  return ApiResponse.created(res, 'Order placed successfully.', { order });
});

/**
 * @desc    Get logged in user's order history
 * @route   GET /api/orders/my-orders or GET /api/orders/myorders
 * @access  Private
 */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('items.product', 'name slug images')
    .sort('-createdAt');

  return ApiResponse.success(res, 200, 'Orders retrieved successfully.', {
    count: orders.length,
    orders,
  });
});

/**
 * @desc    Get single order details by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid order ID format.');
  }

  const order = await Order.findById(id)
    .populate('user', 'name email phone')
    .populate('items.product', 'name slug images');

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  // Customer authorization check
  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Not authorized to view this order.');
  }

  return ApiResponse.success(res, 200, 'Order retrieved.', { order });
});

/**
 * @desc    Customer cancel eligible order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
export const cancelOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason = 'Cancelled by customer' } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid order ID.');
  }

  const order = await Order.findById(id);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  // Ensure owner or admin
  if (
    order.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'You do not have permission to cancel this order.');
  }

  // Check if eligible for cancellation (cannot cancel if shipped or delivered)
  if (['shipped', 'delivered'].includes(order.orderStatus)) {
    throw new ApiError(
      400,
      `Cannot cancel order once it has been ${order.orderStatus}. Please initiate a return request after delivery.`
    );
  }

  if (order.orderStatus === 'cancelled') {
    throw new ApiError(400, 'This order is already cancelled.');
  }

  // Update status & timestamps
  order.orderStatus = 'cancelled';
  order.cancelledAt = new Date();
  order.notes = order.notes ? `${order.notes} | ${reason}` : reason;

  // Restore inventory
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity },
    });
  }

  // If already paid via stripe/online, mark as refunded or pending refund
  if (order.payment?.status === 'paid') {
    order.payment.status = 'refunded';
  }

  await order.save();

  return ApiResponse.success(res, 200, 'Order cancelled successfully.', { order });
});

/**
 * @desc    Get all orders with search & status filters (Admin only)
 * @route   GET /api/admin/orders
 * @access  Private/Admin
 */
export const getAllOrders = asyncHandler(async (req, res) => {
  const { search, status, paymentStatus, page = 1, limit = 15 } = req.query;

  const queryObj = {};

  // Status filters
  if (status && status !== 'all') {
    queryObj.orderStatus = status;
  }

  if (paymentStatus && paymentStatus !== 'all') {
    queryObj['payment.status'] = paymentStatus;
  }

  // Search by order ID or customer name/email
  if (search && search.trim() !== '') {
    if (mongoose.Types.ObjectId.isValid(search.trim())) {
      queryObj._id = search.trim();
    } else {
      queryObj.$or = [
        { 'shippingAddress.fullName': { $regex: search.trim(), $options: 'i' } },
        { 'shippingAddress.email': { $regex: search.trim(), $options: 'i' } },
      ];
    }
  }

  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.max(1, parseInt(limit, 10) || 15);
  const skip = (parsedPage - 1) * parsedLimit;

  const [total, orders] = await Promise.all([
    Order.countDocuments(queryObj),
    Order.find(queryObj)
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(parsedLimit),
  ]);

  return ApiResponse.paginated(res, orders, parsedPage, parsedLimit, total);
});

/**
 * @desc    Update order status or payment status (Admin only)
 * @route   PUT /api/admin/orders/:id/status
 * @access  Private/Admin
 */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { orderStatus, paymentStatus, trackingNumber, notes } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid order ID.');
  }

  const order = await Order.findById(id);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const validOrderStatuses = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ];
  const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];

  if (orderStatus) {
    if (!validOrderStatuses.includes(orderStatus)) {
      throw new ApiError(400, `Invalid order status '${orderStatus}'.`);
    }

    const previousStatus = order.orderStatus;
    order.orderStatus = orderStatus;

    if (orderStatus === 'delivered' && !order.deliveredAt) {
      order.deliveredAt = new Date();
    } else if (orderStatus === 'cancelled' && previousStatus !== 'cancelled') {
      order.cancelledAt = new Date();
      // Restore inventory
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
      }
    }
  }

  if (paymentStatus) {
    if (!validPaymentStatuses.includes(paymentStatus)) {
      throw new ApiError(400, `Invalid payment status '${paymentStatus}'.`);
    }
    order.payment.status = paymentStatus;
    if (paymentStatus === 'paid' && !order.payment.paidAt) {
      order.payment.paidAt = new Date();
    }
  }

  if (notes !== undefined) {
    order.notes = notes;
  }

  await order.save();

  return ApiResponse.success(res, 200, 'Order status updated successfully.', { order });
});
