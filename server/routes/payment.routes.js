import { Router } from 'express';
import express from 'express';
import {
  createCheckoutSession,
  handleWebhook,
  verifySession,
} from '../controllers/payment.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// Webhook endpoint (Raw body for signature validation)
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  handleWebhook
);

// Protected customer payment routes
router.post('/create-checkout-session', protect, createCheckoutSession);
router.get('/verify/:sessionId', protect, verifySession);

export default router;
