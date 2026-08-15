import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import categoryService from '../../services/categoryService';

const initialState = {
  categories: [],
  isLoading: false,
  isError: false,
  message: '',
};

export const fetchCategories = createAsyncThunk(
  'categories/fetchCategories',
  async (includeInactive = false, thunkAPI) => {
    try {
      return await categoryService.getCategories(includeInactive);
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch categories';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Create Category (Admin)
export const createCategory = createAsyncThunk(
  'categories/createCategory',
  async (categoryData, thunkAPI) => {
    try {
      const res = await categoryService.createCategory(categoryData);
      return res.data?.category;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to create category';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Update Category (Admin)
export const updateCategory = createAsyncThunk(
  'categories/updateCategory',
  async ({ id, categoryData }, thunkAPI) => {
    try {
      const res = await categoryService.updateCategory(id, categoryData);
      return res.data?.category;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to update category';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Delete Category (Admin)
export const deleteCategory = createAsyncThunk(
  'categories/deleteCategory',
  async (id, thunkAPI) => {
    try {
      await categoryService.deleteCategory(id);
      return id;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to delete category';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload?.data?.categories || [];
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Delete Category
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.categories = state.categories.filter((c) => c._id !== action.payload);
      });
  },
});

export default categorySlice.reducer;
