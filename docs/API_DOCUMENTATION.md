# 📖 ShopVerse REST API Specification

Complete reference documentation for all public, customer, and administrative RESTful endpoints.

**Base URL**: `http://localhost:5000/api`

---

## 🔐 1. Authentication Endpoints

### 1.1 Register Customer
- **Endpoint**: `POST /api/auth/register`
- **Access**: Public
- **Description**: Registers a new customer account, hashes password using 12-round bcrypt, generates JWT, and sets `token` in an httpOnly cookie.

#### Request Body
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "UserPassword123!"
}
```

#### Success Response (`201 Created`)
```json
{
  "success": true,
  "message": "User registered successfully.",
  "data": {
    "user": {
      "_id": "66bc8d1234567890abcdef12",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "user",
      "createdAt": "2026-08-15T02:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Error Responses
- `400 Bad Request`: Missing name, invalid email format, or password < 6 characters.
- `409 Conflict`: Email already exists.

---

### 1.2 Login
- **Endpoint**: `POST /api/auth/login`
- **Access**: Public
- **Description**: Authenticates email and password, returning JWT and customer profile.

#### Request Body
```json
{
  "email": "jane@example.com",
  "password": "UserPassword123!"
}
```

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "_id": "66bc8d1234567890abcdef12",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Error Response (`401 Unauthorized`)
```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

---

## 📦 2. Product Endpoints

### 2.1 Get Products (Catalog Listing)
- **Endpoint**: `GET /api/products`
- **Access**: Public
- **Query Parameters**:
  - `page` (number, default: 1)
  - `limit` (number, default: 12)
  - `search` (string)
  - `category` (string, Category ID or slug)
  - `minPrice` (number)
  - `maxPrice` (number)
  - `ratings` (number, e.g. 4)
  - `inStock` (boolean)
  - `sort` (`newest` | `price_asc` | `price_desc` | `rating`)

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Products retrieved.",
  "data": [
    {
      "_id": "66bc8d34567890abcdef1234",
      "name": "Wireless Noise Cancelling Headphones",
      "slug": "wireless-noise-cancelling-headphones",
      "brand": "AudioPhile",
      "price": 299.99,
      "discountPrice": 249.99,
      "stock": 15,
      "ratings": 4.8,
      "numReviews": 24,
      "images": [{ "url": "https://images.unsplash.com/photo-..." }]
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 45,
    "pages": 4,
    "hasMore": true
  }
}
```

---

## 🛒 3. Shopping Cart Endpoints

### 3.1 Get User Cart
- **Endpoint**: `GET /api/cart`
- **Access**: Private (`Authorization: Bearer <TOKEN>`)
- **Description**: Fetches persistent user cart, validates each item against active database stock, and calculates server totals.

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Cart retrieved successfully.",
  "data": {
    "cart": {
      "_id": "66bc8d567890abcdef123456",
      "items": [
        {
          "product": {
            "_id": "66bc8d34567890abcdef1234",
            "name": "Wireless Noise Cancelling Headphones",
            "price": 299.99,
            "discountPrice": 249.99,
            "stock": 15
          },
          "quantity": 2,
          "price": 249.99
        }
      ],
      "itemCount": 2,
      "subtotal": 499.98,
      "shippingCost": 0,
      "tax": 40.0,
      "total": 539.98
    }
  }
}
```

---

## 📋 4. Order & Checkout Endpoints

### 4.1 Place Order
- **Endpoint**: `POST /api/orders`
- **Access**: Private (`Authorization: Bearer <TOKEN>`)
- **Description**: Creates new order, verifies prices & stock in DB, decrements inventory, and empties cart.

#### Request Body
```json
{
  "shippingAddress": {
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+1 555-0199",
    "street": "123 Market St, Apt 4B",
    "city": "San Francisco",
    "state": "CA",
    "postalCode": "94103",
    "country": "United States"
  },
  "paymentMethod": "cod",
  "notes": "Please leave at the front porch."
}
```

#### Success Response (`201 Created`)
```json
{
  "success": true,
  "message": "Order placed successfully.",
  "data": {
    "order": {
      "_id": "66bc8d7890abcdef12345678",
      "user": "66bc8d1234567890abcdef12",
      "items": [
        {
          "product": "66bc8d34567890abcdef1234",
          "name": "Wireless Noise Cancelling Headphones",
          "quantity": 2,
          "price": 249.99
        }
      ],
      "subtotal": 499.98,
      "shippingCost": 0,
      "tax": 40.0,
      "totalPrice": 539.98,
      "orderStatus": "pending",
      "payment": { "method": "cod", "status": "pending" },
      "createdAt": "2026-08-15T02:30:00.000Z"
    }
  }
}
```

---

## 💳 5. Stripe Payment Endpoints

### 5.1 Create Stripe Checkout Session
- **Endpoint**: `POST /api/payments/create-checkout-session`
- **Access**: Private (`Authorization: Bearer <TOKEN>`)

#### Request Body
```json
{
  "shippingAddress": { ... },
  "items": [ { "product": "66bc8d34567890abcdef1234", "quantity": 1 } ]
}
```

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Checkout session created.",
  "data": {
    "sessionId": "cs_test_a1b2c3d4...",
    "url": "https://checkout.stripe.com/c/pay/cs_test_a1b2c3d4...",
    "orderId": "66bc8d7890abcdef12345678"
  }
}
```

---

## ⭐ 6. Product Review Endpoints

### 6.1 Submit Customer Review
- **Endpoint**: `POST /api/products/:productId/reviews`
- **Access**: Private
- **Description**: Submits rating (1–5) and comment; scans past customer orders to automatically assign Verified Buyer badge and recalculates product average score.

#### Request Body
```json
{
  "rating": 5,
  "title": "Exceptional audio fidelity",
  "comment": "Bass is deep, ANC blocks plane noise perfectly, and battery lasts all week."
}
```

#### Success Response (`201 Created`)
```json
{
  "success": true,
  "message": "Review submitted successfully.",
  "data": {
    "review": {
      "_id": "66bc8d901234567890abcdef",
      "user": { "name": "Jane Doe", "avatar": "" },
      "product": "66bc8d34567890abcdef1234",
      "rating": 5,
      "title": "Exceptional audio fidelity",
      "comment": "Bass is deep...",
      "isVerifiedPurchase": true,
      "createdAt": "2026-08-15T02:45:00.000Z"
    }
  }
}
```
