import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import productService from '../../services/productService';

const initialState = {
  products: [],
  product: null,
  featuredProducts: [],
  relatedProducts: [],
  meta: {
    page: 1,
    limit: 12,
    total: 0,
    pages: 1,
    hasMore: false,
  },
  filters: {
    search: '',
    category: '',
    brand: '',
    minPrice: '',
    maxPrice: '',
    ratings: '',
    sort: 'newest',
    page: 1,
  },
  isLoading: false,
  isDetailLoading: false,
  isError: false,
  message: '',
};

// Fetch products with filters
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params, thunkAPI) => {
    try {
      return await productService.getProducts(params);
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch products';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch featured products for homepage
export const fetchFeaturedProducts = createAsyncThunk(
  'products/fetchFeaturedProducts',
  async (_, thunkAPI) => {
    try {
      return await productService.getProducts({ isFeatured: true, limit: 8 });
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch featured products';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch product details by ID or slug
export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (id, thunkAPI) => {
    try {
      return await productService.getProductById(id);
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch product details';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch related products for detail page
export const fetchRelatedProducts = createAsyncThunk(
  'products/fetchRelatedProducts',
  async ({ category, excludeId }, thunkAPI) => {
    try {
      const res = await productService.getProducts({ category, limit: 4 });
      const filtered = (res.data || []).filter((p) => p._id !== excludeId);
      return filtered;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch related products';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Create Product (Admin)
export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, thunkAPI) => {
    try {
      const res = await productService.createProduct(productData);
      return res.data?.product;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to create product';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Update Product (Admin)
export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, thunkAPI) => {
    try {
      const res = await productService.updateProduct(id, productData);
      return res.data?.product;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to update product';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Delete Product (Admin)
export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, thunkAPI) => {
    try {
      await productService.deleteProduct(id);
      return id;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to delete product';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilter: (state, action) => {
      state.filters = { ...state.filters, ...action.payload, page: action.payload.page || 1 };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearCurrentProduct: (state) => {
      state.product = null;
      state.relatedProducts = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload?.data || [];
        state.meta = action.payload?.meta || initialState.meta;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Featured Products
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.featuredProducts = action.payload?.data || [];
      })
      // Fetch Product by ID
      .addCase(fetchProductById.pending, (state) => {
        state.isDetailLoading = true;
        state.isError = false;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.isDetailLoading = false;
        state.product = action.payload?.data?.product || null;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.isDetailLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Related Products
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.relatedProducts = action.payload || [];
      })
      // Delete Product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p._id !== action.payload);
      });
  },
});

export const { setFilter, resetFilters, clearCurrentProduct } = productSlice.actions;
export default productSlice.reducer;
