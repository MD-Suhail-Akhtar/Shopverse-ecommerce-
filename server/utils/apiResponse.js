/**
 * Standard API response helper.
 * Ensures all successful responses follow the same structure.
 */
class ApiResponse {
  /**
   * Send a success response.
   * @param {object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Success message
   * @param {object|array} data - Response payload
   * @param {object} meta - Optional metadata (pagination, counts, etc.)
   */
  static success(res, statusCode = 200, message = 'Success', data = null, meta = null) {
    const response = {
      success: true,
      message,
    };

    if (data !== null) {
      response.data = data;
    }

    if (meta !== null) {
      response.meta = meta;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Send a created response (201).
   */
  static created(res, message = 'Resource created successfully', data = null) {
    return ApiResponse.success(res, 201, message, data);
  }

  /**
   * Send a paginated response.
   */
  static paginated(res, data, page, limit, total) {
    return ApiResponse.success(res, 200, 'Success', data, {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    });
  }
}

export default ApiResponse;
