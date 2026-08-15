import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import orderService from '../../services/orderService';
import { clearCart } from '../cart/cartSlice';

const initialState = {
  orders: [],
  currentOrder: null,
  allOrders: [],
  meta: {
    page: 1,
    limit: 15,
    total: 0,
    pages: 1,
  },
  isLoading: false,
  isError: false,
  isSuccess: false,
  message: '',
};

// Create new order
export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (orderData, thunkAPI) => {
    try {
      const res = await orderService.createOrder(orderData);
      thunkAPI.dispatch(clearCart());
      return res.data?.order;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to place order';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch my orders
export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMyOrders',
  async (_, thunkAPI) => {
    try {
      const res = await orderService.getMyOrders();
      return res.data?.orders || [];
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch orders';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch single order details
export const fetchOrderById = createAsyncThunk(
  'orders/fetchOrderById',
  async (id, thunkAPI) => {
    try {
      const res = await orderService.getOrderById(id);
      return res.data?.order;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch order';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Cancel customer order
export const cancelCustomerOrder = createAsyncThunk(
  'orders/cancelCustomerOrder',
  async ({ id, reason }, thunkAPI) => {
    try {
      const res = await orderService.cancelOrder(id, reason);
      return res.data?.order;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to cancel order';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch all orders (Admin)
export const fetchAllOrders = createAsyncThunk(
  'orders/fetchAllOrders',
  async (params, thunkAPI) => {
    try {
      return await orderService.getAllOrders(params);
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch admin orders';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Update order status (Admin)
export const updateAdminOrderStatus = createAsyncThunk(
  'orders/updateAdminOrderStatus',
  async ({ id, statusData }, thunkAPI) => {
    try {
      const res = await orderService.updateOrderStatus(id, statusData);
      return res.data?.order;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to update status';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    resetOrderState: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = false;
      state.message = '';
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Place Order
      .addCase(placeOrder.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentOrder = action.payload;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Fetch My Orders
      .addCase(fetchMyOrders.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Fetch Single Order
      .addCase(fetchOrderById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Cancel Customer Order
      .addCase(cancelCustomerOrder.fulfilled, (state, action) => {
        if (action.payload) {
          const updated = action.payload;
          state.currentOrder = updated;
          state.orders = state.orders.map((o) =>
            o._id === updated._id ? updated : o
          );
        }
      })

      // Fetch All Orders (Admin)
      .addCase(fetchAllOrders.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allOrders = action.payload?.data || [];
        state.meta = action.payload?.meta || state.meta;
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Update Admin Order Status
      .addCase(updateAdminOrderStatus.fulfilled, (state, action) => {
        if (action.payload) {
          const updated = action.payload;
          state.allOrders = state.allOrders.map((o) =>
            o._id === updated._id ? { ...o, ...updated } : o
          );
        }
      });
  },
});

export const { resetOrderState, clearCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
