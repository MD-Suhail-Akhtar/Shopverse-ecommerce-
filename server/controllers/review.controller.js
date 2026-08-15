import Review from '../models/Review.model.js';
import Product from '../models/Product.model.js';
import Order from '../models/Order.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import { ApiError } from '../middleware/error.middleware.js';
import mongoose from 'mongoose';

/**
 * @desc    Get all reviews for a product with rating distribution breakdown
 * @route   GET /api/products/:productId/reviews
 * @access  Public
 */
export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID format.');
  }

  const reviews = await Review.find({ product: productId })
    .populate('user', 'name avatar')
    .sort('-createdAt');

  // Calculate rating distribution breakdown (1-5 stars)
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let totalRatingSum = 0;

  reviews.forEach((rev) => {
    const star = Math.floor(rev.rating);
    if (distribution[star] !== undefined) {
      distribution[star]++;
    }
    totalRatingSum += rev.rating;
  });

  const count = reviews.length;
  const averageRating = count > 0 ? Math.round((totalRatingSum / count) * 10) / 10 : 0;

  return ApiResponse.success(res, 200, 'Product reviews retrieved.', {
    count,
    averageRating,
    distribution,
    reviews,
  });
});

/**
 * @desc    Create a product review
 * @route   POST /api/products/:productId/reviews
 * @access  Private
 */
export const createReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title = '', comment } = req.body;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5) {
    throw new ApiError(400, 'Rating must be an integer or number between 1 and 5.');
  }

  if (!comment || comment.trim().length === 0) {
    throw new ApiError(400, 'Review comment is required.');
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product not found or currently unavailable.');
  }

  // Check for duplicate review
  const existingReview = await Review.findOne({
    user: req.user._id,
    product: productId,
  });

  if (existingReview) {
    throw new ApiError(
      400,
      'You have already submitted a review for this product. Please edit your existing review.'
    );
  }

  // Check if user has purchased this product
  const purchasedOrder = await Order.findOne({
    user: req.user._id,
    'items.product': productId,
    orderStatus: { $ne: 'cancelled' },
  });

  const isVerifiedPurchase = !!purchasedOrder;

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating: numericRating,
    title: title.trim(),
    comment: comment.trim(),
    isVerifiedPurchase,
  });

  // Populate user data for instant display
  const populated = await Review.findById(review._id).populate('user', 'name avatar');

  return ApiResponse.created(res, 'Review submitted successfully.', {
    review: populated,
  });
});

/**
 * @desc    Update a review
 * @route   PUT /api/reviews/:id
 * @access  Private
 */
export const updateReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rating, title, comment } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid review ID.');
  }

  const review = await Review.findById(id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  // Ensure owner or admin
  if (
    review.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Not authorized to edit this review.');
  }

  if (rating !== undefined) {
    const numRating = Number(rating);
    if (numRating < 1 || numRating > 5) {
      throw new ApiError(400, 'Rating must be between 1 and 5.');
    }
    review.rating = numRating;
  }

  if (title !== undefined) review.title = title.trim();
  if (comment !== undefined) {
    if (comment.trim().length === 0) {
      throw new ApiError(400, 'Comment cannot be empty.');
    }
    review.comment = comment.trim();
  }

  await review.save();

  const populated = await Review.findById(review._id).populate('user', 'name avatar');

  return ApiResponse.success(res, 200, 'Review updated successfully.', {
    review: populated,
  });
});

/**
 * @desc    Delete a review
 * @route   DELETE /api/reviews/:id
 * @access  Private
 */
export const deleteReview = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid review ID.');
  }

  const review = await Review.findById(id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  // Ensure owner or admin
  if (
    review.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Not authorized to delete this review.');
  }

  const productId = review.product;
  await Review.findByIdAndDelete(id);

  // Recalculate average rating on product
  await Review.calcAverageRating(productId);

  return ApiResponse.success(res, 200, 'Review deleted successfully.');
});

/**
 * @desc    Get all reviews across all products (Admin moderation)
 * @route   GET /api/admin/reviews
 * @access  Private/Admin
 */
export const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 15);
  const skip = (page - 1) * limit;

  const [total, reviews] = await Promise.all([
    Review.countDocuments(),
    Review.find()
      .populate('user', 'name email avatar')
      .populate('product', 'name images price slug')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
  ]);

  return ApiResponse.paginated(res, reviews, page, limit, total);
});
