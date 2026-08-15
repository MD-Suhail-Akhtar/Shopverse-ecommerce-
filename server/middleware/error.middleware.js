/**
 * Custom API Error class with standard HTTP status code factory helpers
 */
export class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(msg = 'Bad request', errors = []) {
    return new ApiError(400, msg, errors);
  }

  static unauthorized(msg = 'Unauthorized access. Please log in.', errors = []) {
    return new ApiError(401, msg, errors);
  }

  static forbidden(msg = 'Access denied. Insufficient permissions.', errors = []) {
    return new ApiError(403, msg, errors);
  }

  static notFound(msg = 'Requested resource not found.', errors = []) {
    return new ApiError(404, msg, errors);
  }

  static conflict(msg = 'Resource conflict or duplicate entry.', errors = []) {
    return new ApiError(409, msg, errors);
  }

  static unprocessableEntity(msg = 'Unprocessable entity.', errors = []) {
    return new ApiError(422, msg, errors);
  }

  static internal(msg = 'Internal server error.', errors = []) {
    return new ApiError(500, msg, errors);
  }
}

/**
 * Handle 404 - Route not found
 */
export const notFound = (req, res, next) => {
  const error = new ApiError(404, `Cannot find ${req.method} ${req.originalUrl} on this server.`);
  next(error);
};

/**
 * Centralized production-hardened error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [];

  // 1. Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ID format for field '${err.path}': ${err.value}`;
  }

  // 2. Mongoose Duplicate Key (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'resource';
    const val = err.keyValue ? err.keyValue[field] : '';
    message = `Duplicate entry for field '${field}' (${val}). Please use a unique value.`;
  }

  // 3. Mongoose Schema Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 422;
    message = 'Data validation failed.';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // 4. JWT Authentication Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token. Please sign in again.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again.';
  }

  // 5. Payload / Body Too Large Error
  if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Payload too large. Please reduce file or request size.';
  }

  // Structure consistent error JSON response
  res.status(statusCode).json({
    success: false,
    message,
    ...(errors.length > 0 && { errors }),
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};
