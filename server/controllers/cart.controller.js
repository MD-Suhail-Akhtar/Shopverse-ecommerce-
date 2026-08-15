import Cart from '../models/Cart.model.js';
import Product from '../models/Product.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import { ApiError } from '../middleware/error.middleware.js';
import mongoose from 'mongoose';

/**
 * Helper to compute authoritative pricing & shipping
 */
const calculateCartTotals = (items) => {
  const subtotal = items.reduce((sum, item) => {
    const unitPrice =
      item.product.discountPrice > 0 && item.product.discountPrice < item.product.price
        ? item.product.discountPrice
        : item.product.price;
    return sum + unitPrice * item.quantity;
  }, 0);

  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const shippingCost = roundedSubtotal > 100 || items.length === 0 ? 0 : 9.99;
  const tax = Math.round(roundedSubtotal * 0.08 * 100) / 100; // 8% estimated tax
  const total = Math.round((roundedSubtotal + shippingCost + tax) * 100) / 100;

  return {
    subtotal: roundedSubtotal,
    shippingCost,
    tax,
    total,
  };
};

/**
 * @desc    Get user's shopping cart
 * @route   GET /api/cart
 * @access  Private
 */
export const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate({
    path: 'items.product',
    select: 'name slug price discountPrice images stock brand isActive category',
  });

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  // Sanitize: Filter out deleted or deactivated products and adjust quantities to live stock
  let cartModified = false;
  const validItems = [];

  for (const item of cart.items) {
    if (!item.product || item.product.isActive === false) {
      cartModified = true;
      continue;
    }

    // Check stock bounds
    if (item.product.stock <= 0) {
      cartModified = true;
      continue; // Remove sold out items
    }

    if (item.quantity > item.product.stock) {
      item.quantity = item.product.stock;
      cartModified = true;
    }

    // Update item price to current DB price
    const effectivePrice =
      item.product.discountPrice > 0 && item.product.discountPrice < item.product.price
        ? item.product.discountPrice
        : item.product.price;

    item.price = effectivePrice;
    validItems.push(item);
  }

  if (cartModified) {
    cart.items = validItems;
    await cart.save();
  }

  const totals = calculateCartTotals(cart.items);

  return ApiResponse.success(res, 200, 'Cart retrieved successfully.', {
    cart: {
      _id: cart._id,
      user: cart.user,
      items: cart.items,
      itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      ...totals,
    },
  });
});

/**
 * @desc    Add item to cart
 * @route   POST /api/cart
 * @access  Private
 */
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID format.');
  }

  const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);

  // 1. Verify product exists and check live inventory
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product not found or currently unavailable.');
  }

  if (product.stock <= 0) {
    throw new ApiError(400, `"${product.name}" is currently out of stock.`);
  }

  // 2. Find or create user cart
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  // 3. Check if product is already in cart
  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId.toString()
  );

  const effectivePrice =
    product.discountPrice > 0 && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  if (itemIndex > -1) {
    const existingQty = cart.items[itemIndex].quantity;
    const newQty = existingQty + parsedQty;

    if (newQty > product.stock) {
      throw new ApiError(
        400,
        `Cannot add ${parsedQty} more. Only ${product.stock} units available in stock (${existingQty} already in your bag).`
      );
    }

    cart.items[itemIndex].quantity = newQty;
    cart.items[itemIndex].price = effectivePrice;
  } else {
    if (parsedQty > product.stock) {
      throw new ApiError(
        400,
        `Requested quantity (${parsedQty}) exceeds available stock (${product.stock}).`
      );
    }

    cart.items.push({
      product: product._id,
      quantity: parsedQty,
      price: effectivePrice,
    });
  }

  await cart.save();

  // Populate and return updated cart
  cart = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name slug price discountPrice images stock brand isActive category',
  });

  const totals = calculateCartTotals(cart.items);

  return ApiResponse.success(res, 200, 'Item added to cart.', {
    cart: {
      _id: cart._id,
      user: cart.user,
      items: cart.items,
      itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      ...totals,
    },
  });
});

/**
 * @desc    Update item quantity in cart
 * @route   PUT /api/cart/:productId
 * @access  Private
 */
export const updateCartItemQuantity = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID format.');
  }

  const parsedQty = parseInt(quantity, 10);
  if (isNaN(parsedQty)) {
    throw new ApiError(400, 'Valid quantity integer is required.');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId.toString()
  );

  if (itemIndex === -1) {
    throw new ApiError(404, 'Product not found in your cart.');
  }

  // If quantity <= 0, remove item
  if (parsedQty <= 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    // Validate live stock from DB
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      cart.items.splice(itemIndex, 1); // remove unavailable item
    } else {
      if (parsedQty > product.stock) {
        throw new ApiError(
          400,
          `Cannot update quantity to ${parsedQty}. Only ${product.stock} units available.`
        );
      }

      const effectivePrice =
        product.discountPrice > 0 && product.discountPrice < product.price
          ? product.discountPrice
          : product.price;

      cart.items[itemIndex].quantity = parsedQty;
      cart.items[itemIndex].price = effectivePrice;
    }
  }

  await cart.save();

  cart = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name slug price discountPrice images stock brand isActive category',
  });

  const totals = calculateCartTotals(cart.items);

  return ApiResponse.success(res, 200, 'Cart quantity updated.', {
    cart: {
      _id: cart._id,
      user: cart.user,
      items: cart.items,
      itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      ...totals,
    },
  });
});

/**
 * @desc    Remove product from cart
 * @route   DELETE /api/cart/:productId
 * @access  Private
 */
export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId.toString()
  );

  await cart.save();

  cart = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name slug price discountPrice images stock brand isActive category',
  });

  const totals = calculateCartTotals(cart.items);

  return ApiResponse.success(res, 200, 'Item removed from cart.', {
    cart: {
      _id: cart._id,
      user: cart.user,
      items: cart.items,
      itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      ...totals,
    },
  });
});

/**
 * @desc    Clear entire cart
 * @route   DELETE /api/cart
 * @access  Private
 */
export const clearCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });

  if (cart) {
    cart.items = [];
    cart.totalAmount = 0;
    await cart.save();
  }

  return ApiResponse.success(res, 200, 'Cart cleared successfully.', {
    cart: {
      items: [],
      itemCount: 0,
      subtotal: 0,
      shippingCost: 0,
      tax: 0,
      total: 0,
    },
  });
});

/**
 * @desc    Synchronize guest cart items with user DB cart after login
 * @route   POST /api/cart/sync
 * @access  Private
 */
export const syncCart = asyncHandler(async (req, res) => {
  const { guestItems = [] } = req.body;

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  for (const guestItem of guestItems) {
    const pId = guestItem.product || guestItem._id;
    if (!pId || !mongoose.Types.ObjectId.isValid(pId)) continue;

    const product = await Product.findById(pId);
    if (!product || !product.isActive || product.stock <= 0) continue;

    const existingIdx = cart.items.findIndex(
      (item) => item.product.toString() === pId.toString()
    );

    const effectivePrice =
      product.discountPrice > 0 && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

    if (existingIdx > -1) {
      const mergedQty = Math.min(
        cart.items[existingIdx].quantity + (guestItem.quantity || 1),
        product.stock
      );
      cart.items[existingIdx].quantity = mergedQty;
      cart.items[existingIdx].price = effectivePrice;
    } else {
      cart.items.push({
        product: product._id,
        quantity: Math.min(guestItem.quantity || 1, product.stock),
        price: effectivePrice,
      });
    }
  }

  await cart.save();

  cart = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name slug price discountPrice images stock brand isActive category',
  });

  const totals = calculateCartTotals(cart.items);

  return ApiResponse.success(res, 200, 'Cart synchronized successfully.', {
    cart: {
      _id: cart._id,
      user: cart.user,
      items: cart.items,
      itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      ...totals,
    },
  });
});
