import { ApiError } from '../middleware/error.middleware.js';

export const validateCheckout = (req, res, next) => {
  const { shippingAddress, items } = req.body;
  const errors = [];

  if (!shippingAddress) {
    errors.push({ field: 'shippingAddress', message: 'Shipping address object is required.' });
  } else {
    const { fullName, email, phone, street, city, state, postalCode, country } = shippingAddress;

    if (!fullName || fullName.trim().length === 0) {
      errors.push({ field: 'shippingAddress.fullName', message: 'Full name is required.' });
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      errors.push({ field: 'shippingAddress.email', message: 'Valid email address is required.' });
    }
    if (!phone || phone.trim().length === 0) {
      errors.push({ field: 'shippingAddress.phone', message: 'Phone number is required.' });
    }
    if (!street || street.trim().length === 0) {
      errors.push({ field: 'shippingAddress.street', message: 'Street address is required.' });
    }
    if (!city || city.trim().length === 0) {
      errors.push({ field: 'shippingAddress.city', message: 'City is required.' });
    }
    if (!state || state.trim().length === 0) {
      errors.push({ field: 'shippingAddress.state', message: 'State or province is required.' });
    }
    if (!postalCode || postalCode.trim().length === 0) {
      errors.push({ field: 'shippingAddress.postalCode', message: 'Postal / ZIP code is required.' });
    }
    if (!country || country.trim().length === 0) {
      errors.push({ field: 'shippingAddress.country', message: 'Country is required.' });
    }
  }

  // Items are optional in request if order is created from user's current DB cart
  if (items && Array.isArray(items) && items.length === 0) {
    errors.push({ field: 'items', message: 'Order must contain at least one item.' });
  }

  if (errors.length > 0) {
    const error = new ApiError(400, 'Validation failed for checkout.');
    error.errors = errors;
    return next(error);
  }

  next();
};
