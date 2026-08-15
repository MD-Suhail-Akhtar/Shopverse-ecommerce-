import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '../store/store';
import ProductCard from '../components/ProductCard';

const mockProduct = {
  _id: 'prod_999',
  name: 'Noise Cancelling Studio Headphones',
  price: 299.99,
  discountPrice: 249.99,
  stock: 12,
  brand: 'AudioPhile',
  ratings: 4.8,
  numReviews: 24,
  images: [{ url: 'https://example.com/headphones.jpg' }],
};

describe('ProductCard Component', () => {
  it('renders product information, brand, prices, and discount badge correctly', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <ProductCard product={mockProduct} />
        </BrowserRouter>
      </Provider>
    );

    expect(
      screen.getByText('Noise Cancelling Studio Headphones')
    ).toBeInTheDocument();
    expect(screen.getByText('AudioPhile')).toBeInTheDocument();
    expect(screen.getByText('$249.99')).toBeInTheDocument();
    expect(screen.getByText('$299.99')).toBeInTheDocument();
    expect(screen.getByText(/Sale/i)).toBeInTheDocument();
  });

  it('renders Out of Stock state when product stock is 0', () => {
    const outOfStockProd = {
      ...mockProduct,
      stock: 0,
    };

    render(
      <Provider store={store}>
        <BrowserRouter>
          <ProductCard product={outOfStockProd} />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });
});
