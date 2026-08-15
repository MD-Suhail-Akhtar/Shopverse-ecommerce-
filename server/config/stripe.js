import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder';

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2023-10-16',
});

export const isStripeConfigured = () => {
  return (
    process.env.STRIPE_SECRET_KEY &&
    !process.env.STRIPE_SECRET_KEY.includes('your_stripe_secret_key') &&
    process.env.STRIPE_SECRET_KEY.startsWith('sk_test_')
  );
};

export default stripe;
