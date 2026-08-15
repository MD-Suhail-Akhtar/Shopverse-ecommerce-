import { Router } from 'express';
import {
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
  getAllReviewsAdmin,
} from '../controllers/review.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// Public / Customer Product Reviews
router.get('/products/:productId/reviews', getProductReviews);
router.post('/products/:productId/reviews', protect, createReview);

// Review Modification
router.route('/reviews/:id').put(protect, updateReview).delete(protect, deleteReview);

// Admin Moderation
router.get('/admin/reviews', protect, authorize('admin'), getAllReviewsAdmin);
router.delete('/admin/reviews/:id', protect, authorize('admin'), deleteReview);

export default router;
