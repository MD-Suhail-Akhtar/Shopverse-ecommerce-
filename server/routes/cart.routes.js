import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
  syncCart,
} from '../controllers/cart.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// All cart operations require authentication
router.use(protect);

router.route('/').get(getCart).post(addToCart).delete(clearCart);
router.post('/sync', syncCart);
router.route('/:productId').put(updateCartItemQuantity).delete(removeFromCart);

export default router;
