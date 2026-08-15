import User from '../models/User.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendTokenResponse } from '../utils/tokenHelper.js';
import { ApiError } from '../middleware/error.middleware.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Check required fields
  if (!name || !email || !password) {
    throw new ApiError(400, 'Please provide name, email and password.');
  }

  // Check if email is already registered
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  // Create user (password is hashed by the pre-save hook)
  const user = await User.create({
    name,
    email,
    password,
  });

  sendTokenResponse(user, 201, res, 'Registration successful.');
});

/**
 * @desc    Log in a user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Please provide email and password.');
  }

  // Find user and explicitly include the password field
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(401, 'This account has been deactivated. Contact support.');
  }

  // Verify password
  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  sendTokenResponse(user, 200, res, 'Login successful.');
});

/**
 * @desc    Log out — clear the token cookie
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000), // expires in 5 seconds
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
    data: null,
  });
});

/**
 * @desc    Get the currently logged-in user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  // req.user is set by the protect middleware
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    message: 'User profile retrieved.',
    data: { user },
  });
});
