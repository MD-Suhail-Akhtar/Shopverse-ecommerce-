import { describe, it, expect, beforeEach } from 'vitest';
import cartReducer, {
  addToCart,
  clearCart,
} from '../features/cart/cartSlice';

describe('Cart Reducer Unit Tests', () => {
  let initialState;

  beforeEach(() => {
    initialState = {
      items: [],
      subtotal: 0,
      shippingCost: 0,
      tax: 0,
      total: 0,
      itemCount: 0,
      isLoading: false,
      isError: false,
      message: '',
    };
  });

  const mockProduct = {
    _id: 'prod_123',
    name: 'Wireless Ergonomic Keyboard',
    price: 150.0,
    discountPrice: 120.0,
    stock: 10,
    images: [{ url: 'https://example.com/img.jpg' }],
    brand: 'LogiTech',
  };

  it('should handle initial state with empty items', () => {
    const state = cartReducer(undefined, { type: 'unknown' });
    expect(Array.isArray(state.items)).toBe(true);
  });

  it('should add new product and calculate discounted subtotal and free shipping (> $100)', () => {
    const nextState = cartReducer(
      initialState,
      addToCart({ product: mockProduct, quantity: 1 })
    );

    expect(nextState.items.length).toBe(1);
    expect(nextState.items[0].name).toBe('Wireless Ergonomic Keyboard');
    expect(nextState.subtotal).toBe(120.0);
    expect(nextState.shippingCost).toBe(0); // Subtotal > 100 qualifies for free shipping
    expect(nextState.tax).toBe(9.6); // 8% of 120
    expect(nextState.total).toBe(129.6);
  });

  it('should calculate shipping fee when subtotal is below $100 threshold', () => {
    const cheapProduct = {
      _id: 'cheap_1',
      name: 'USB-C Cable',
      price: 25.0,
      discountPrice: 0,
      stock: 50,
    };

    const nextState = cartReducer(
      initialState,
      addToCart({ product: cheapProduct, quantity: 1 })
    );

    expect(nextState.subtotal).toBe(25.0);
    expect(nextState.shippingCost).toBe(9.99); // standard shipping applied
    expect(nextState.tax).toBe(2.0);
    expect(nextState.total).toBe(36.99);
  });

  it('should increment existing item quantity up to product stock limit', () => {
    let state = cartReducer(
      initialState,
      addToCart({ product: mockProduct, quantity: 2 })
    );

    state = cartReducer(
      state,
      addToCart({ product: mockProduct, quantity: 3 })
    );

    expect(state.items.length).toBe(1);
    expect(state.items[0].quantity).toBe(5);
    expect(state.subtotal).toBe(600.0);
  });

  it('should reset all totals to 0 when clearCart is dispatched', () => {
    let state = cartReducer(
      initialState,
      addToCart({ product: mockProduct, quantity: 2 })
    );

    state = cartReducer(state, clearCart());

    expect(state.items.length).toBe(0);
    expect(state.subtotal).toBe(0);
    expect(state.shippingCost).toBe(0);
    expect(state.total).toBe(0);
  });
});
