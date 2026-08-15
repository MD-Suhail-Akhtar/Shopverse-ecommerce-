import { Router } from 'express';
import { getDashboardStats } from '../controllers/admin.controller.js';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../controllers/user.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// All Admin routes require protect and admin authorization
router.use(protect, authorize('admin'));

// Analytics Dashboard
router.get('/dashboard', getDashboardStats);

// User Management
router.route('/users').get(getAllUsers);
router.route('/users/:id').get(getUserById).put(updateUser).delete(deleteUser);

export default router;
