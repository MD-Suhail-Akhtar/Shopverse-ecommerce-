import Product from '../models/Product.model.js';
import Category from '../models/Category.model.js';
import Review from '../models/Review.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import { ApiError } from '../middleware/error.middleware.js';
import mongoose from 'mongoose';

/**
 * @desc    Get all products with filtering, search, sorting & pagination
 * @route   GET /api/products
 * @access  Public
 */
export const getAllProducts = asyncHandler(async (req, res) => {
  const {
    search,
    keyword,
    category,
    brand,
    minPrice,
    maxPrice,
    ratings,
    isFeatured,
    inStock,
    sort,
    page = 1,
    limit = 12,
  } = req.query;

  const queryObj = { isActive: true };

  // 1. Search filter (by name, description, or brand)
  const searchTerm = search || keyword;
  if (searchTerm && searchTerm.trim() !== '') {
    queryObj.$or = [
      { name: { $regex: searchTerm.trim(), $options: 'i' } },
      { description: { $regex: searchTerm.trim(), $options: 'i' } },
      { brand: { $regex: searchTerm.trim(), $options: 'i' } },
    ];
  }

  // 2. Category filter (by ID or Category slug/name)
  if (category && category !== 'all') {
    if (mongoose.Types.ObjectId.isValid(category)) {
      queryObj.category = category;
    } else {
      const foundCategory = await Category.findOne({
        $or: [{ slug: category.toLowerCase() }, { name: new RegExp(`^${category}$`, 'i') }],
      });
      if (foundCategory) {
        queryObj.category = foundCategory._id;
      } else {
        // Return empty if category doesn't exist
        queryObj.category = new mongoose.Types.ObjectId();
      }
    }
  }

  // 3. Brand filter
  if (brand && brand !== 'all') {
    queryObj.brand = { $regex: new RegExp(`^${brand.trim()}$`, 'i') };
  }

  // 4. Price range filter
  if (minPrice !== undefined || maxPrice !== undefined) {
    queryObj.price = {};
    if (minPrice !== undefined && minPrice !== '') {
      queryObj.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      queryObj.price.$lte = Number(maxPrice);
    }
  }

  // 5. Ratings filter (e.g. ratings >= 4)
  if (ratings !== undefined && ratings !== '') {
    queryObj.ratings = { $gte: Number(ratings) };
  }

  // 6. Featured filter
  if (isFeatured === 'true' || isFeatured === true) {
    queryObj.isFeatured = true;
  }

  // 7. In stock filter
  if (inStock === 'true' || inStock === true) {
    queryObj.stock = { $gt: 0 };
  }

  // 8. Sorting logic
  let sortOption = { createdAt: -1 }; // default: newest
  if (sort) {
    switch (sort) {
      case 'price_asc':
      case 'price-asc':
      case 'lowest':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
      case 'price-desc':
      case 'highest':
        sortOption = { price: -1 };
        break;
      case 'rating':
      case 'ratings':
      case 'top_rated':
        sortOption = { ratings: -1, numReviews: -1 };
        break;
      case 'newest':
      case 'latest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'name_asc':
        sortOption = { name: 1 };
        break;
      case 'name_desc':
        sortOption = { name: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }
  }

  // 9. Pagination
  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 12));
  const skip = (parsedPage - 1) * parsedLimit;

  // Execute queries in parallel
  const [total, products] = await Promise.all([
    Product.countDocuments(queryObj),
    Product.find(queryObj)
      .populate('category', 'name slug image')
      .sort(sortOption)
      .skip(skip)
      .limit(parsedLimit),
  ]);

  return ApiResponse.paginated(res, products, parsedPage, parsedLimit, total);
});

/**
 * @desc    Get single product by ID or slug
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  let product;

  if (mongoose.Types.ObjectId.isValid(id)) {
    product = await Product.findById(id).populate('category', 'name slug image');
  } else {
    product = await Product.findOne({ slug: id }).populate('category', 'name slug image');
  }

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  return ApiResponse.success(res, 200, 'Product retrieved successfully.', { product });
});

/**
 * @desc    Create a product
 * @route   POST /api/products
 * @access  Private/Admin
 */
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    discountPrice,
    category,
    brand,
    stock,
    images,
    isFeatured,
    isActive,
  } = req.body;

  // Verify category exists
  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    throw new ApiError(404, 'Specified category does not exist.');
  }

  // Format images array if strings or single object were passed
  let formattedImages = [];
  if (Array.isArray(images) && images.length > 0) {
    formattedImages = images.map((img) =>
      typeof img === 'string' ? { url: img, alt: name } : img
    );
  } else if (typeof images === 'string') {
    formattedImages = [{ url: images, alt: name }];
  } else {
    // Default placeholder
    formattedImages = [
      {
        url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
        alt: name,
      },
    ];
  }

  const product = await Product.create({
    name,
    description,
    price: Number(price),
    discountPrice: discountPrice ? Number(discountPrice) : 0,
    category,
    brand: brand || '',
    stock: Number(stock),
    images: formattedImages,
    isFeatured: Boolean(isFeatured),
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  const populatedProduct = await Product.findById(product._id).populate(
    'category',
    'name slug image'
  );

  return ApiResponse.created(res, 'Product created successfully.', { product: populatedProduct });
});

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  let product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  // If updating category, check that it exists
  if (req.body.category) {
    const categoryExists = await Category.findById(req.body.category);
    if (!categoryExists) {
      throw new ApiError(404, 'Specified category does not exist.');
    }
  }

  // Handle images if provided
  if (req.body.images) {
    if (Array.isArray(req.body.images)) {
      req.body.images = req.body.images.map((img) =>
        typeof img === 'string' ? { url: img, alt: product.name } : img
      );
    } else if (typeof req.body.images === 'string') {
      req.body.images = [{ url: req.body.images, alt: product.name }];
    }
  }

  // Convert numbers if present
  if (req.body.price !== undefined) req.body.price = Number(req.body.price);
  if (req.body.discountPrice !== undefined) req.body.discountPrice = Number(req.body.discountPrice);
  if (req.body.stock !== undefined) req.body.stock = Number(req.body.stock);

  product = await Product.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  }).populate('category', 'name slug image');

  return ApiResponse.success(res, 200, 'Product updated successfully.', { product });
});

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  // Remove all associated reviews
  await Review.deleteMany({ product: id });

  // Delete product
  await Product.findByIdAndDelete(id);

  return ApiResponse.success(res, 200, 'Product and associated reviews deleted successfully.', null);
});
