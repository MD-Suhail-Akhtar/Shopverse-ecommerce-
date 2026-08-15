import api from './api';

const paymentService = {
  createCheckoutSession: async (checkoutData) => {
    const response = await api.post('/payments/create-checkout-session', checkoutData);
    return response.data;
  },

  verifyPayment: async (sessionId, orderId) => {
    const response = await api.get(`/payments/verify/${sessionId}?order_id=${orderId || ''}`);
    return response.data;
  },
};

export default paymentService;
