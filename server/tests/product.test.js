import request from 'supertest';
import app from '../app.js';
import User from '../models/User.model.js';
import Category from '../models/Category.model.js';
import Product from '../models/Product.model.js';
import { connectTestDB, closeTestDB, clearCollections } from './setup.js';

describe('Product & Category APIs Test Suite', () => {
  let adminToken = '';
  let customerToken = '';
  let testCategory = null;
  let testProduct = null;

  beforeAll(async () => {
    await connectTestDB();
    await clearCollections();

    // Create Admin User
    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin Tester',
      email: 'admin_test@example.com',
      password: 'AdminPassword123!',
    });
    adminToken = adminRes.body.data.token;
    await User.findByIdAndUpdate(adminRes.body.data.user._id, { role: 'admin' });

    // Create Normal Customer
    const custRes = await request(app).post('/api/auth/register').send({
      name: 'Customer Tester',
      email: 'customer_test@example.com',
      password: 'UserPassword123!',
    });
    customerToken = custRes.body.data.token;

    // Create Initial Category
    testCategory = await Category.create({
      name: 'Electronics Test',
      slug: 'electronics-test',
      description: 'Test Category',
    });

    // Create Initial Product
    testProduct = await Product.create({
      name: 'Test Headphones',
      slug: 'test-headphones',
      description: 'High quality sound test',
      price: 199.99,
      discountPrice: 149.99,
      category: testCategory._id,
      brand: 'AudioTech',
      stock: 15,
      isActive: true,
    });
  });

  afterAll(async () => {
    await clearCollections();
    await closeTestDB();
  });

  describe('GET /api/products', () => {
    it('should list products with pagination and filter parameters', async () => {
      const res = await request(app).get('/api/products?page=1&limit=10');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.meta).toBeDefined();
    });

    it('should filter products by search keyword', async () => {
      const res = await request(app).get('/api/products?search=Headphones');

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].name).toBe('Test Headphones');
    });
  });

  describe('GET /api/products/:id', () => {
    it('should retrieve single product by ID', async () => {
      const res = await request(app).get(`/api/products/${testProduct._id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.product._id).toBe(testProduct._id.toString());
    });

    it('should return 400 or 404 for invalid product ID', async () => {
      const res = await request(app).get('/api/products/invalid_id_format');

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Admin Product Management Authorization', () => {
    it('should allow admin to create product', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Admin Created Camera',
          description: '4K Mirrorless Camera',
          price: 899.99,
          category: testCategory._id,
          stock: 20,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.product.name).toBe('Admin Created Camera');
    });

    it('should forbid customer from creating product (403 Forbidden)', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'Hacker Product',
          price: 1.0,
          category: testCategory._id,
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });
});
