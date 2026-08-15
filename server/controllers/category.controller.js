import Category from '../models/Category.model.js';
import Product from '../models/Product.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import { ApiError } from '../middleware/error.middleware.js';
import mongoose from 'mongoose';

/**
 * @desc    Get all categories
 * @route   GET /api/categories
 * @access  Public
 */
export const getAllCategories = asyncHandler(async (req, res) => {
  const filter = {};
  
  // Public users only see active categories unless admin specifies
  if (!req.query.includeInactive) {
    filter.isActive = true;
  }

  const categories = await Category.find(filter).sort('name');

  return ApiResponse.success(res, 200, 'Categories retrieved successfully.', {
    count: categories.length,
    categories,
  });
});

/**
 * @desc    Get single category by ID or slug
 * @route   GET /api/categories/:id
 * @access  Public
 */
export const getCategoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  let category;

  if (mongoose.Types.ObjectId.isValid(id)) {
    category = await Category.findById(id);
  } else {
    category = await Category.findOne({ slug: id });
  }

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  return ApiResponse.success(res, 200, 'Category retrieved successfully.', { category });
});

/**
 * @desc    Create new category
 * @route   POST /api/categories
 * @access  Private/Admin
 */
export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, isActive } = req.body;

  const existingCategory = await Category.findOne({
    name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
  });

  if (existingCategory) {
    throw new ApiError(409, `Category '${name}' already exists.`);
  }

  const category = await Category.create({
    name,
    description: description || '',
    image: image || '',
    isActive: isActive !== undefined ? isActive : true,
  });

  return ApiResponse.created(res, 'Category created successfully.', { category });
});

/**
 * @desc    Update category
 * @route   PUT /api/categories/:id
 * @access  Private/Admin
 */
export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, image, isActive } = req.body;

  let category = await Category.findById(id);

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  if (name && name.trim().toLowerCase() !== category.name.toLowerCase()) {
    const duplicate = await Category.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      _id: { $ne: id },
    });
    if (duplicate) {
      throw new ApiError(409, `Category '${name}' already exists.`);
    }
    category.name = name;
  }

  if (description !== undefined) category.description = description;
  if (image !== undefined) category.image = image;
  if (isActive !== undefined) category.isActive = isActive;

  await category.save();

  return ApiResponse.success(res, 200, 'Category updated successfully.', { category });
});

/**
 * @desc    Delete category
 * @route   DELETE /api/categories/:id
 * @access  Private/Admin
 */
export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const category = await Category.findById(id);

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  // Check if products exist in this category
  const productCount = await Product.countDocuments({ category: id });
  if (productCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete category. There are ${productCount} products associated with it.`
    );
  }

  await Category.findByIdAndDelete(id);

  return ApiResponse.success(res, 200, 'Category deleted successfully.', null);
});
