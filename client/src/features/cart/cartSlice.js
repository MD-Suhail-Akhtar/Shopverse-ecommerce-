import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import cartService from '../../services/cartService';

const getInitialLocalItems = () => {
  try {
    const raw = localStorage.getItem('cartItems');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const calculateLocalTotals = (items) => {
  const subtotal = items.reduce((sum, item) => {
    const unitPrice =
      item.discountPrice > 0 && item.discountPrice < item.price
        ? item.discountPrice
        : item.price;
    return sum + unitPrice * (item.quantity || 1);
  }, 0);

  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const shipping = roundedSubtotal > 100 || items.length === 0 ? 0 : 9.99;
  const tax = Math.round(roundedSubtotal * 0.08 * 100) / 100;
  const total = Math.round((roundedSubtotal + shipping + tax) * 100) / 100;

  return {
    subtotal: roundedSubtotal,
    shippingCost: shipping,
    tax,
    total,
    itemCount: items.reduce((sum, item) => sum + (item.quantity || 1), 0),
  };
};

const initialItems = getInitialLocalItems();
const initialTotals = calculateLocalTotals(initialItems);

const initialState = {
  items: initialItems,
  ...initialTotals,
  isLoading: false,
  isError: false,
  message: '',
};

// 1. Fetch user's cart from backend
export const fetchUserCart = createAsyncThunk(
  'cart/fetchUserCart',
  async (_, thunkAPI) => {
    try {
      const res = await cartService.getCart();
      return res.data?.cart;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to fetch cart';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// 2. Add item to cart (backend API if authenticated, local sync)
export const addCartItem = createAsyncThunk(
  'cart/addCartItem',
  async ({ product, quantity = 1 }, thunkAPI) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await cartService.addToCart(product._id, quantity);
        return res.data?.cart;
      } catch (error) {
        const message =
          error.response?.data?.message || error.message || 'Failed to add item';
        return thunkAPI.rejectWithValue(message);
      }
    } else {
      // Guest local update
      return { isGuest: true, product, quantity };
    }
  }
);

// 3. Update quantity
export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ productId, quantity }, thunkAPI) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await cartService.updateQuantity(productId, quantity);
        return res.data?.cart;
      } catch (error) {
        const message =
          error.response?.data?.message || error.message || 'Failed to update quantity';
        return thunkAPI.rejectWithValue(message);
      }
    } else {
      return { isGuest: true, productId, quantity };
    }
  }
);

// 4. Remove item
export const removeCartItem = createAsyncThunk(
  'cart/removeCartItem',
  async (productId, thunkAPI) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await cartService.removeFromCart(productId);
        return res.data?.cart;
      } catch (error) {
        const message =
          error.response?.data?.message || error.message || 'Failed to remove item';
        return thunkAPI.rejectWithValue(message);
      }
    } else {
      return { isGuest: true, productId };
    }
  }
);

// 5. Clear cart
export const clearUserCart = createAsyncThunk(
  'cart/clearUserCart',
  async (_, thunkAPI) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await cartService.clearCart();
        return res.data?.cart;
      } catch (error) {
        const message =
          error.response?.data?.message || error.message || 'Failed to clear cart';
        return thunkAPI.rejectWithValue(message);
      }
    } else {
      return { isGuest: true };
    }
  }
);

// 6. Synchronize guest cart items after login
export const syncGuestCart = createAsyncThunk(
  'cart/syncGuestCart',
  async (_, thunkAPI) => {
    try {
      const localItems = getInitialLocalItems();
      if (localItems.length > 0) {
        const res = await cartService.syncCart(localItems);
        localStorage.removeItem('cartItems');
        return res.data?.cart;
      } else {
        const res = await cartService.getCart();
        return res.data?.cart;
      }
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || 'Failed to sync cart';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Synchronous fallback helper for immediate UI responsiveness
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload;
      const pId = product._id;
      const existingIdx = state.items.findIndex(
        (i) => (i.product?._id || i.product || i._id) === pId
      );

      if (existingIdx > -1) {
        const newQty = state.items[existingIdx].quantity + quantity;
        state.items[existingIdx].quantity = Math.min(newQty, product.stock || 99);
      } else {
        state.items.push({
          product: product._id,
          _id: product._id,
          name: product.name,
          price: product.price,
          discountPrice: product.discountPrice || 0,
          image: product.images?.[0]?.url || '',
          stock: product.stock,
          quantity: Math.min(quantity, product.stock || 1),
          brand: product.brand || '',
          slug: product.slug || '',
        });
      }

      const totals = calculateLocalTotals(state.items);
      state.subtotal = totals.subtotal;
      state.shippingCost = totals.shippingCost;
      state.tax = totals.tax;
      state.total = totals.total;
      state.itemCount = totals.itemCount;

      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    clearCart: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.shippingCost = 0;
      state.tax = 0;
      state.total = 0;
      state.itemCount = 0;
      localStorage.removeItem('cartItems');
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user cart
      .addCase(fetchUserCart.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchUserCart.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.items = action.payload.items.map((i) => ({
            product: i.product?._id || i.product,
            _id: i.product?._id || i._id,
            name: i.product?.name || i.name,
            price: i.product?.price || i.price,
            discountPrice: i.product?.discountPrice || 0,
            image: i.product?.images?.[0]?.url || i.image || '',
            stock: i.product?.stock || 0,
            quantity: i.quantity,
            brand: i.product?.brand || '',
            slug: i.product?.slug || '',
          }));
          state.subtotal = action.payload.subtotal;
          state.shippingCost = action.payload.shippingCost;
          state.tax = action.payload.tax;
          state.total = action.payload.total;
          state.itemCount = action.payload.itemCount;
          localStorage.setItem('cartItems', JSON.stringify(state.items));
        }
      })
      .addCase(fetchUserCart.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Add Cart Item
      .addCase(addCartItem.fulfilled, (state, action) => {
        if (action.payload?.isGuest) {
          const { product, quantity } = action.payload;
          const pId = product._id;
          const existingIdx = state.items.findIndex(
            (i) => (i.product?._id || i.product || i._id) === pId
          );

          if (existingIdx > -1) {
            state.items[existingIdx].quantity = Math.min(
              state.items[existingIdx].quantity + quantity,
              product.stock || 99
            );
          } else {
            state.items.push({
              product: product._id,
              _id: product._id,
              name: product.name,
              price: product.price,
              discountPrice: product.discountPrice || 0,
              image: product.images?.[0]?.url || '',
              stock: product.stock,
              quantity: Math.min(quantity, product.stock || 1),
              brand: product.brand || '',
              slug: product.slug || '',
            });
          }

          const totals = calculateLocalTotals(state.items);
          state.subtotal = totals.subtotal;
          state.shippingCost = totals.shippingCost;
          state.tax = totals.tax;
          state.total = totals.total;
          state.itemCount = totals.itemCount;
          localStorage.setItem('cartItems', JSON.stringify(state.items));
        } else if (action.payload?.items) {
          state.items = action.payload.items.map((i) => ({
            product: i.product?._id || i.product,
            _id: i.product?._id || i._id,
            name: i.product?.name || i.name,
            price: i.product?.price || i.price,
            discountPrice: i.product?.discountPrice || 0,
            image: i.product?.images?.[0]?.url || i.image || '',
            stock: i.product?.stock || 0,
            quantity: i.quantity,
            brand: i.product?.brand || '',
            slug: i.product?.slug || '',
          }));
          state.subtotal = action.payload.subtotal;
          state.shippingCost = action.payload.shippingCost;
          state.tax = action.payload.tax;
          state.total = action.payload.total;
          state.itemCount = action.payload.itemCount;
          localStorage.setItem('cartItems', JSON.stringify(state.items));
        }
      })

      // Update Item Quantity
      .addCase(updateCartItem.fulfilled, (state, action) => {
        if (action.payload?.isGuest) {
          const { productId, quantity } = action.payload;
          const idx = state.items.findIndex(
            (i) => (i.product?._id || i.product || i._id) === productId
          );

          if (idx > -1) {
            if (quantity <= 0) {
              state.items.splice(idx, 1);
            } else {
              state.items[idx].quantity = Math.min(
                quantity,
                state.items[idx].stock || 99
              );
            }
          }

          const totals = calculateLocalTotals(state.items);
          state.subtotal = totals.subtotal;
          state.shippingCost = totals.shippingCost;
          state.tax = totals.tax;
          state.total = totals.total;
          state.itemCount = totals.itemCount;
          localStorage.setItem('cartItems', JSON.stringify(state.items));
        } else if (action.payload?.items) {
          state.items = action.payload.items.map((i) => ({
            product: i.product?._id || i.product,
            _id: i.product?._id || i._id,
            name: i.product?.name || i.name,
            price: i.product?.price || i.price,
            discountPrice: i.product?.discountPrice || 0,
            image: i.product?.images?.[0]?.url || i.image || '',
            stock: i.product?.stock || 0,
            quantity: i.quantity,
            brand: i.product?.brand || '',
            slug: i.product?.slug || '',
          }));
          state.subtotal = action.payload.subtotal;
          state.shippingCost = action.payload.shippingCost;
          state.tax = action.payload.tax;
          state.total = action.payload.total;
          state.itemCount = action.payload.itemCount;
          localStorage.setItem('cartItems', JSON.stringify(state.items));
        }
      })

      // Remove Item
      .addCase(removeCartItem.fulfilled, (state, action) => {
        if (action.payload?.isGuest) {
          const { productId } = action.payload;
          state.items = state.items.filter(
            (i) => (i.product?._id || i.product || i._id) !== productId
          );

          const totals = calculateLocalTotals(state.items);
          state.subtotal = totals.subtotal;
          state.shippingCost = totals.shippingCost;
          state.tax = totals.tax;
          state.total = totals.total;
          state.itemCount = totals.itemCount;
          localStorage.setItem('cartItems', JSON.stringify(state.items));
        } else if (action.payload) {
          state.items = action.payload.items.map((i) => ({
            product: i.product?._id || i.product,
            _id: i.product?._id || i._id,
            name: i.product?.name || i.name,
            price: i.product?.price || i.price,
            discountPrice: i.product?.discountPrice || 0,
            image: i.product?.images?.[0]?.url || i.image || '',
            stock: i.product?.stock || 0,
            quantity: i.quantity,
            brand: i.product?.brand || '',
            slug: i.product?.slug || '',
          }));
          state.subtotal = action.payload.subtotal;
          state.shippingCost = action.payload.shippingCost;
          state.tax = action.payload.tax;
          state.total = action.payload.total;
          state.itemCount = action.payload.itemCount;
          localStorage.setItem('cartItems', JSON.stringify(state.items));
        }
      })

      // Clear Cart
      .addCase(clearUserCart.fulfilled, (state) => {
        state.items = [];
        state.subtotal = 0;
        state.shippingCost = 0;
        state.tax = 0;
        state.total = 0;
        state.itemCount = 0;
        localStorage.removeItem('cartItems');
      })

      // Sync Guest Cart
      .addCase(syncGuestCart.fulfilled, (state, action) => {
        if (action.payload) {
          state.items = action.payload.items.map((i) => ({
            product: i.product?._id || i.product,
            _id: i.product?._id || i._id,
            name: i.product?.name || i.name,
            price: i.product?.price || i.price,
            discountPrice: i.product?.discountPrice || 0,
            image: i.product?.images?.[0]?.url || i.image || '',
            stock: i.product?.stock || 0,
            quantity: i.quantity,
            brand: i.product?.brand || '',
            slug: i.product?.slug || '',
          }));
          state.subtotal = action.payload.subtotal;
          state.shippingCost = action.payload.shippingCost;
          state.tax = action.payload.tax;
          state.total = action.payload.total;
          state.itemCount = action.payload.itemCount;
        }
      });
  },
});

export const { addToCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
