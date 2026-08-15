import request from 'supertest';
import app from '../app.js';
import User from '../models/User.model.js';
import Category from '../models/Category.model.js';
import Product from '../models/Product.model.js';
import Order from '../models/Order.model.js';
import { connectTestDB, closeTestDB, clearCollections } from './setup.js';

describe('Cart & Order APIs Test Suite', () => {
  let customerToken = '';
  let customerUser = null;
  let testProduct = null;

  beforeAll(async () => {
    await connectTestDB();
    await clearCollections();

    // Create Customer User
    const custRes = await request(app).post('/api/auth/register').send({
      name: 'Shopping Customer',
      email: 'shopper@example.com',
      password: 'UserPassword123!',
    });
    customerToken = custRes.body.data.token;
    customerUser = custRes.body.data.user;

    const cat = await Category.create({
      name: 'Gadgets',
      slug: 'gadgets',
      description: 'Gadgets category',
    });

    testProduct = await Product.create({
      name: 'Smart Fitness Tracker',
      slug: 'smart-fitness-tracker',
      description: 'Tracks heart rate and GPS',
      price: 120.0,
      discountPrice: 99.0,
      category: cat._id,
      stock: 5,
      isActive: true,
    });
  });

  afterAll(async () => {
    await clearCollections();
    await closeTestDB();
  });

  describe('Cart Operations (/api/cart)', () => {
    it('should add product to user cart with live DB price', async () => {
      const res = await request(app)
        .post('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: testProduct._id,
          quantity: 2,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.cart.items.length).toBe(1);
      expect(res.body.data.cart.subtotal).toBe(198.0); // 2 * $99.00
    });

    it('should reject adding more quantity than remaining stock (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: testProduct._id,
          quantity: 10, // exceeds available stock 5
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/available in stock/i);
    });

    it('should retrieve user cart via GET /api/cart', async () => {
      const res = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.cart.items.length).toBe(1);
    });
  });

  describe('Order & Checkout Operations (/api/orders)', () => {
    it('should place order from cart, deduct stock, and empty cart', async () => {
      const initialStock = (await Product.findById(testProduct._id)).stock;

      const orderPayload = {
        shippingAddress: {
          fullName: 'Shopping Customer',
          email: 'shopper@example.com',
          phone: '+1 555-0199',
          street: '100 Main St',
          city: 'Boston',
          state: 'MA',
          postalCode: '02108',
          country: 'United States',
        },
        paymentMethod: 'cod',
      };

      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderPayload);

      expect(res.status).toBe(201);
      expect(res.body.data.order).toBeDefined();
      expect(res.body.data.order.orderStatus).toBe('pending');
      expect(res.body.data.order.totalPrice).toBeGreaterThan(0);

      // Verify product stock was reduced
      const updatedProduct = await Product.findById(testProduct._id);
      expect(updatedProduct.stock).toBe(initialStock - 2);

      // Verify cart was cleared
      const cartRes = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`);
      expect(cartRes.body.data.cart.items.length).toBe(0);
    });

    it('should reject checkout when cart is empty (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          shippingAddress: {
            fullName: 'Test User',
            email: 'test@example.com',
            phone: '123',
            street: 'st',
            city: 'ct',
            state: 'st',
            postalCode: '123',
            country: 'US',
          },
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/cart is empty/i);
    });
  });
});
