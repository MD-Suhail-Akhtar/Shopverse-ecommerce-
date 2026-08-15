import { ApiError } from '../middleware/error.middleware.js';
import mongoose from 'mongoose';

/**
 * Validate product creation and update inputs.
 */
export const validateProduct = (req, res, next) => {
  const { name, description, price, category, stock } = req.body;
  const errors = [];

  // Required only on creation (POST) or if present on update
  if (req.method === 'POST') {
    if (!name || name.trim().length === 0) {
      errors.push({ field: 'name', message: 'Product name is required.' });
    }
    if (!description || description.trim().length === 0) {
      errors.push({ field: 'description', message: 'Product description is required.' });
    }
    if (price === undefined || price === null || price === '') {
      errors.push({ field: 'price', message: 'Product price is required.' });
    }
    if (!category || category.trim().length === 0) {
      errors.push({ field: 'category', message: 'Product category is required.' });
    }
    if (stock === undefined || stock === null || stock === '') {
      errors.push({ field: 'stock', message: 'Product stock is required.' });
    }
  }

  // Field value validation
  if (name !== undefined && name.trim().length > 200) {
    errors.push({ field: 'name', message: 'Product name cannot exceed 200 characters.' });
  }

  if (price !== undefined && (isNaN(price) || Number(price) < 0)) {
    errors.push({ field: 'price', message: 'Price must be a positive number.' });
  }

  if (req.body.discountPrice !== undefined && req.body.discountPrice !== '') {
    if (isNaN(req.body.discountPrice) || Number(req.body.discountPrice) < 0) {
      errors.push({ field: 'discountPrice', message: 'Discount price must be a positive number.' });
    } else if (price !== undefined && Number(req.body.discountPrice) >= Number(price)) {
      errors.push({ field: 'discountPrice', message: 'Discount price must be less than regular price.' });
    }
  }

  if (stock !== undefined && (isNaN(stock) || Number(stock) < 0 || !Number.isInteger(Number(stock)))) {
    errors.push({ field: 'stock', message: 'Stock must be a non-negative integer.' });
  }

  if (category && !mongoose.Types.ObjectId.isValid(category)) {
    errors.push({ field: 'category', message: 'Invalid category ID format.' });
  }

  if (errors.length > 0) {
    const error = new ApiError(400, 'Validation failed.');
    error.errors = errors;
    return next(error);
  }

  next();
};
