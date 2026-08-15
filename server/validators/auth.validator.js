import { ApiError } from '../middleware/error.middleware.js';

/**
 * Validate register request body.
 */
export const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Name is required.' });
  } else if (name.trim().length > 50) {
    errors.push({ field: 'name', message: 'Name cannot exceed 50 characters.' });
  }

  if (!email || email.trim().length === 0) {
    errors.push({ field: 'email', message: 'Email is required.' });
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' });
  }

  if (!password) {
    errors.push({ field: 'password', message: 'Password is required.' });
  } else if (password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters.' });
  }

  if (errors.length > 0) {
    const error = new ApiError(400, 'Validation failed.');
    error.errors = errors;
    return next(error);
  }

  next();
};

/**
 * Validate login request body.
 */
export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || email.trim().length === 0) {
    errors.push({ field: 'email', message: 'Email is required.' });
  }

  if (!password) {
    errors.push({ field: 'password', message: 'Password is required.' });
  }

  if (errors.length > 0) {
    const error = new ApiError(400, 'Validation failed.');
    error.errors = errors;
    return next(error);
  }

  next();
};

/**
 * Validate change password request.
 */
export const validateChangePassword = (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const errors = [];

  if (!currentPassword) {
    errors.push({ field: 'currentPassword', message: 'Current password is required.' });
  }

  if (!newPassword) {
    errors.push({ field: 'newPassword', message: 'New password is required.' });
  } else if (newPassword.length < 6) {
    errors.push({ field: 'newPassword', message: 'New password must be at least 6 characters.' });
  }

  if (!confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'Password confirmation is required.' });
  } else if (newPassword && newPassword !== confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match.' });
  }

  if (errors.length > 0) {
    const error = new ApiError(400, 'Validation failed.');
    error.errors = errors;
    return next(error);
  }

  next();
};
