import { ApiError } from '../middleware/error.middleware.js';

/**
 * Validate category creation and update inputs.
 */
export const validateCategory = (req, res, next) => {
  const { name, description } = req.body;
  const errors = [];

  if (req.method === 'POST') {
    if (!name || name.trim().length === 0) {
      errors.push({ field: 'name', message: 'Category name is required.' });
    }
  }

  if (name !== undefined && name.trim().length > 100) {
    errors.push({ field: 'name', message: 'Category name cannot exceed 100 characters.' });
  }

  if (description !== undefined && description.trim().length > 500) {
    errors.push({ field: 'description', message: 'Description cannot exceed 500 characters.' });
  }

  if (errors.length > 0) {
    const error = new ApiError(400, 'Validation failed.');
    error.errors = errors;
    return next(error);
  }

  next();
};
