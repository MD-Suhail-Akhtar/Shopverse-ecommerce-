import jwt from 'jsonwebtoken';

/**
 * Generate a JWT token for a user.
 * @param {string} id - User's MongoDB _id
 * @returns {string} Signed JWT
 */
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * Send token response — sets both a JSON body and an httpOnly cookie.
 * @param {object} user - Mongoose user document
 * @param {number} statusCode - HTTP status
 * @param {object} res - Express response
 * @param {string} message - Response message
 */
export const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = generateToken(user._id);

  const cookieExpireDays = parseInt(process.env.JWT_COOKIE_EXPIRE, 10) || 7;

  const cookieOptions = {
    expires: new Date(Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      message,
      data: { user, token },
    });
};
