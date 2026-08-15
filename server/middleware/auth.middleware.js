import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import { ApiError } from './error.middleware.js';

/**
 * Protect routes — verify JWT token and attach user to request.
 * Token can come from:
 *  1. Authorization header: "Bearer <token>"
 *  2. Cookie: "token"
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    // Check Authorization header
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    // Fallback to cookie
    else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      throw new ApiError(401, 'Not authorized. No token provided.');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request (exclude password)
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new ApiError(401, 'User belonging to this token no longer exists.');
    }

    if (!user.isActive) {
      throw new ApiError(401, 'This account has been deactivated.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    // JWT verification errors are caught by the centralized error handler
    next(error);
  }
};

/**
 * Restrict access to specific roles.
 * Must be used after the protect middleware.
 *
 * Usage: authorize('admin')
 *        authorize('admin', 'user')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Not authorized. Please log in.'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Role '${req.user.role}' is not authorized to access this resource.`)
      );
    }

    next();
  };
};
