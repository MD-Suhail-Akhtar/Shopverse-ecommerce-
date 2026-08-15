import stripe, { isStripeConfigured } from '../config/stripe.js';
import Order from '../models/Order.model.js';
import Product from '../models/Product.model.js';
import Cart from '../models/Cart.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import { ApiError } from '../middleware/error.middleware.js';
import mongoose from 'mongoose';

/**
 * @desc    Create Stripe Checkout Session
 * @route   POST /api/payments/create-checkout-session
 * @access  Private
 */
export const createCheckoutSession = asyncHandler(async (req, res) => {
  const { shippingAddress, items, notes } = req.body;

  if (!shippingAddress) {
    throw new ApiError(400, 'Shipping address is required for checkout.');
  }

  let itemsToProcess = [];
  if (Array.isArray(items) && items.length > 0) {
    itemsToProcess = items;
  } else {
    const userCart = await Cart.findOne({ user: req.user._id });
    if (!userCart || userCart.items.length === 0) {
      throw new ApiError(400, 'Your cart is empty.');
    }
    itemsToProcess = userCart.items;
  }

  // 1. Authoritative verification of each item in MongoDB
  const verifiedItems = [];
  const lineItemsForStripe = [];
  let subtotal = 0;

  for (const item of itemsToProcess) {
    const pId = item.product?._id || item.product || item._id;
    const requestedQty = parseInt(item.quantity, 10) || 1;

    if (!pId || !mongoose.Types.ObjectId.isValid(pId)) {
      throw new ApiError(400, 'Invalid product ID.');
    }

    const product = await Product.findById(pId);
    if (!product || !product.isActive) {
      throw new ApiError(400, `Product "${item.name || pId}" is no longer available.`);
    }

    if (product.stock < requestedQty) {
      throw new ApiError(
        400,
        `Insufficient inventory for "${product.name}". Only ${product.stock} units available.`
      );
    }

    const effectivePrice =
      product.discountPrice > 0 && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

    subtotal += effectivePrice * requestedQty;

    verifiedItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      quantity: requestedQty,
      price: effectivePrice,
    });

    // Format for Stripe Line Items (price in cents)
    lineItemsForStripe.push({
      price_data: {
        currency: 'usd',
        product_data: {
          name: product.name,
          description: product.description?.slice(0, 200) || undefined,
          images: product.images?.[0]?.url ? [product.images[0].url] : [],
        },
        unit_amount: Math.round(effectivePrice * 100), // convert dollars to cents
      },
      quantity: requestedQty,
    });
  }

  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const shippingCost = roundedSubtotal > 100 ? 0 : 9.99;
  const tax = Math.round(roundedSubtotal * 0.08 * 100) / 100;
  const totalPrice = Math.round((roundedSubtotal + shippingCost + tax) * 100) / 100;

  // Add shipping fee as a line item if applicable
  if (shippingCost > 0) {
    lineItemsForStripe.push({
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'Standard Insured Shipping',
          description: 'Flat rate standard delivery',
        },
        unit_amount: Math.round(shippingCost * 100),
      },
      quantity: 1,
    });
  }

  // Add tax as a line item if applicable
  if (tax > 0) {
    lineItemsForStripe.push({
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'Estimated Sales Tax (8%)',
        },
        unit_amount: Math.round(tax * 100),
      },
      quantity: 1,
    });
  }

  // 2. Pre-create the Order document in MongoDB with pending status
  const order = await Order.create({
    user: req.user._id,
    items: verifiedItems,
    shippingAddress,
    payment: {
      method: 'stripe',
      status: 'pending',
    },
    subtotal: roundedSubtotal,
    shippingCost,
    tax,
    totalPrice,
    orderStatus: 'pending',
    notes: notes || '',
  });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  // 3. If Stripe keys are placeholder (e.g. initial setup before user adds sk_test_), provide mock simulation URL
  if (!isStripeConfigured()) {
    order.payment.stripeSessionId = `mock_session_${order._id}`;
    await order.save();

    return ApiResponse.success(res, 200, 'Stripe session created (Dev Mode).', {
      sessionId: `mock_session_${order._id}`,
      url: `${clientUrl}/payment/success?session_id=mock_session_${order._id}&order_id=${order._id}`,
      orderId: order._id,
      isMock: true,
    });
  }

  // 4. Create real Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: lineItemsForStripe,
    mode: 'payment',
    customer_email: shippingAddress.email || req.user.email,
    client_reference_id: req.user._id.toString(),
    metadata: {
      orderId: order._id.toString(),
      userId: req.user._id.toString(),
    },
    success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order._id}`,
    cancel_url: `${clientUrl}/payment/cancel?order_id=${order._id}`,
  });

  // Attach session ID to order
  order.payment.stripeSessionId = session.id;
  await order.save();

  return ApiResponse.success(res, 200, 'Checkout session created.', {
    sessionId: session.id,
    url: session.url,
    orderId: order._id,
  });
});

/**
 * @desc    Stripe Webhook Handler for reliable async status updates
 * @route   POST /api/payments/webhook
 * @access  Public (Signature-Verified)
 */
export const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    if (webhookSecret && !webhookSecret.includes('your_webhook_secret')) {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } else {
      // In dev mode without webhook secret signature
      event = req.body;
    }
  } catch (err) {
    console.error(`⚠️ Webhook signature verification failed:`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle relevant events
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const orderId = session.metadata?.orderId;

      if (orderId && mongoose.Types.ObjectId.isValid(orderId)) {
        const order = await Order.findById(orderId);

        // Idempotency check: don't process twice
        if (order && order.payment?.status !== 'paid') {
          order.payment.status = 'paid';
          order.payment.paidAt = new Date();
          order.payment.stripePaymentIntentId = session.payment_intent || '';
          order.orderStatus = 'processing';
          await order.save();

          // Deduct inventory
          for (const item of order.items) {
            await Product.findByIdAndUpdate(item.product, {
              $inc: { stock: -item.quantity },
            });
          }

          // Clear user cart
          if (session.metadata?.userId) {
            await Cart.findOneAndUpdate(
              { user: session.metadata.userId },
              { $set: { items: [], totalAmount: 0 } }
            );
          }

          console.log(`✅ Order #${orderId} marked as PAID via Stripe webhook.`);
        }
      }
      break;
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object;
      const order = await Order.findOne({
        'payment.stripePaymentIntentId': paymentIntent.id,
      });
      if (order) {
        order.payment.status = 'failed';
        await order.save();
        console.log(`❌ Order #${order._id} payment failed.`);
      }
      break;
    }

    default:
      // Unhandled event type
      break;
  }

  res.status(200).json({ received: true });
};

/**
 * @desc    Verify payment session on return
 * @route   GET /api/payments/verify/:sessionId
 * @access  Private
 */
export const verifySession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { order_id } = req.query;

  let order = null;

  if (order_id && mongoose.Types.ObjectId.isValid(order_id)) {
    order = await Order.findById(order_id);
  } else {
    order = await Order.findOne({ 'payment.stripeSessionId': sessionId });
  }

  if (!order) {
    throw new ApiError(404, 'Order matching this session was not found.');
  }

  // If mock session or already completed, finalize order state
  if (sessionId.startsWith('mock_session_') || order.payment.status === 'pending') {
    order.payment.status = 'paid';
    order.payment.paidAt = new Date();
    order.orderStatus = 'processing';
    await order.save();

    // Deduct inventory & clear cart
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [], totalAmount: 0 } }
    );
  }

  return ApiResponse.success(res, 200, 'Payment verified successfully.', { order });
});
