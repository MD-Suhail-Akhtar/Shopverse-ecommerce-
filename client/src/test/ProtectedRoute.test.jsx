import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminRoute from '../components/AdminRoute';

const createMockStore = (authState) => {
  return configureStore({
    reducer: {
      auth: authReducer,
    },
    preloadedState: {
      auth: authState,
    },
  });
};

describe('Route Security Guards', () => {
  it('redirects unauthenticated user to /login when visiting ProtectedRoute', () => {
    const store = createMockStore({
      isAuthenticated: false,
      user: null,
      isLoading: false,
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/checkout']}>
          <Routes>
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <div>Secret Checkout Page</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Login Page Target</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.queryByText('Secret Checkout Page')).not.toBeInTheDocument();
    expect(screen.getByText('Login Page Target')).toBeInTheDocument();
  });

  it('allows authenticated user to view protected page', () => {
    const store = createMockStore({
      isAuthenticated: true,
      user: { name: 'Customer Jane', role: 'user' },
      isLoading: false,
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/checkout']}>
          <Routes>
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <div>Secret Checkout Page</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Secret Checkout Page')).toBeInTheDocument();
  });

  it('blocks regular customer from accessing AdminRoute and redirects to /', () => {
    const store = createMockStore({
      isAuthenticated: true,
      user: { name: 'Customer Jane', role: 'user' },
      isLoading: false,
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Secret Dashboard</div>
                </AdminRoute>
              }
            />
            <Route path="/" element={<div>Customer Storefront Home</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.queryByText('Admin Secret Dashboard')).not.toBeInTheDocument();
    expect(screen.getByText('Customer Storefront Home')).toBeInTheDocument();
  });
});
