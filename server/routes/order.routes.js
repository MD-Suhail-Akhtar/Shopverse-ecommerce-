import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/order.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { validateCheckout } from '../validators/order.validator.js';

const router = Router();

// Customer Endpoints (Protected)
router.post('/', protect, validateCheckout, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/myorders', protect, getMyOrders); // alias
router.get('/:id', protect, getOrderById);
router.put('/:id/cancel', protect, cancelOrder);

// Admin Endpoints (Protected + Admin Role)
router.get('/admin/all', protect, authorize('admin'), getAllOrders);
router.get('/admin/:id', protect, authorize('admin'), getOrderById);
router.put('/admin/:id/status', protect, authorize('admin'), updateOrderStatus);

export default router;
