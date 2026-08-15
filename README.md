# 🛍️ ShopVerse — Production Full-Stack MERN E-Commerce Platform

[![Node.js](https://img.shields.io/badge/Node.js-v20+-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-lightgrey.svg)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-19.x-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9.x-green.svg)](https://www.mongodb.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Test_Mode-6366f1.svg)](https://stripe.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📌 Project Overview

**ShopVerse** is an enterprise-grade, full-stack E-Commerce web application built using the modern **MERN Stack** (MongoDB, Express.js, React, Node.js) with ES Modules, Tailwind CSS v4, Redux Toolkit, and Stripe Payment processing.

Designed with modular architecture, strict separation of concerns, zero-trust price validation, real-time inventory reservation, and defensive security measures (Helmet, NoSQL injection protection, rate limiting, and 12-round bcrypt password hashing), ShopVerse is suitable for both commercial deployment and academic capstone evaluation.

---

## 🚀 Key Features

### 👤 Customer Experience
- **Interactive Browsing & Search**: Debounced live catalog search (400ms lag-free typing) and multi-parameter filtering (Category, Price Presets, 1–5 Star Ratings, In-Stock filter).
- **Product Details & Gallery**: Multi-image thumbnail carousel, live stock inventory counters with low-stock warnings, and related product recommendations.
- **Persistent Shopping Bag**: Database-backed cart persistence for logged-in users with instant guest-to-account synchronization upon authentication.
- **Frictionless Checkout**: React Hook Form + Zod client and server validation for shipping destinations, delivery notes, and instant summary calculations.
- **Stripe & Cash on Delivery**: Multi-gateway payment options supporting Stripe Checkout (Test Sandbox) and Direct Pay-on-Delivery.
- **Order Management & Live Stepper**: Detailed tracking timeline (*Order Placed* → *Confirmed* → *Processing* → *In Transit* → *Delivered*) and one-click self-service order cancellation with automatic stock replenishment.
- **Customer Reviews & Ratings**: 1–5 star interactive rating selector, written feedback, automated arithmetic rating recalculation on products, and **Verified Buyer** badge detection.

### 🛡️ Administrative Console (`/admin`)
- **Real-Time Analytics & Charts**: Gross revenue tracking, completed vs pending order distributions, customer counts, and interactive **Recharts** monthly revenue & category split visualizers.
- **Product Catalog Management**: Create, edit, publish, modify stock, and delete catalog products.
- **Category Taxonomy**: Organize product collections with banner images and dynamic slugs.
- **Order Fulfillment Portal**: Search orders by customer name/ID, filter by fulfillment status, add tracking notes, and update shipping stages.
- **User Directory & Access Control**: View registered accounts, promote/demote administrator roles, and enable/disable accounts with self-deletion safeguards.
- **Review Moderation**: Moderate spam and inappropriate feedback with automated average score recalculation.
- **Store Configuration**: Configure store metadata, tax rates, free shipping thresholds, and security monitors.

---

## 🛠️ Tech Stack

| Layer | Technology | Description |
|---|---|---|
| **Frontend UI** | React 19 + Vite 8 | Fast React SPA with modern hooks and JSX bundling |
| **Styling** | Tailwind CSS v4 | CSS-first configuration using `@theme` in `index.css` |
| **State Management** | Redux Toolkit | Global state slices (`auth`, `products`, `categories`, `cart`, `orders`) |
| **Forms & Validation** | React Hook Form + Zod | Schema-based client and server input validation |
| **Icons & Charts** | Lucide / React Icons + Recharts | Responsive SVGs and gradient analytical charts |
| **Backend Runtime** | Node.js + Express 5 (ES Modules) | RESTful API server with centralized error routing |
| **Database** | MongoDB + Mongoose 9 | NoSQL document database with compound indexes & static methods |
| **Authentication** | JWT + bcryptjs | JSON Web Tokens with 12-round salted hashing & httpOnly cookies |
| **Payment Gateway** | Stripe SDK (Test Mode) | Hosted Stripe Checkout Sessions and raw webhook handler |
| **Testing** | Jest + Supertest (Backend) & Vitest (Frontend) | Full-stack automated test runners with 100% pass rates |

---

## 🏛️ System Architecture

```mermaid
graph TD
    Client[React 19 + Vite Client]
    Redux[Redux Toolkit Store]
    Axios[Axios Interceptor /api]
    Server[Express 5 Node.js Server]
    Security[Helmet + MongoSanitize + RateLimiter]
    Auth[JWT + bcrypt Auth Middleware]
    Controllers[REST API Controllers]
    Mongoose[Mongoose Models]
    MongoDB[(MongoDB Database)]
    Stripe[Stripe Checkout Cloud]

    Client --> Redux
    Redux --> Axios
    Axios -->|HTTP / JSON| Security
    Security --> Auth
    Auth --> Server
    Server --> Controllers
    Controllers --> Mongoose
    Mongoose --> MongoDB
    Controllers -->|Create Session| Stripe
    Stripe -->|Webhooks| Controllers
```

---

## 📂 Project Structure

```
Ecommerce web Application/
├── client/                     # React Frontend Application
│   ├── src/
│   │   ├── components/         # Reusable UI (Navbar, Footer, ProductCard, Modal, StarRating, etc.)
│   │   ├── features/           # Redux Slices (authSlice, productSlice, cartSlice, orderSlice)
│   │   ├── hooks/              # Custom React Hooks (useDebounce, etc.)
│   │   ├── layouts/            # Page Layouts (MainLayout, AdminLayout)
│   │   ├── pages/              # Customer Views (Home, Products, Details, Cart, Checkout, Orders)
│   │   │   └── admin/          # Admin Views (Dashboard, Products, Categories, Orders, Users, Settings)
│   │   ├── services/           # Axios API Layer (api.js, authService, cartService, orderService, etc.)
│   │   ├── store/              # Redux Store Configuration
│   │   └── test/               # Vitest Frontend Unit & Component Tests
│   ├── vite.config.js          # Vite + Tailwind v4 + Proxy + Vitest Config
│   └── package.json
│
├── server/                     # Express Node.js Backend
│   ├── config/                 # Database (db.js) & Stripe (stripe.js) Configurations
│   ├── controllers/            # Request Handlers (auth, product, category, cart, order, payment, admin, review)
│   ├── middleware/             # Auth (protect/authorize) & Error Handlers (ApiError, notFound)
│   ├── models/                 # Mongoose Schemas (User, Product, Category, Cart, Order, Review)
│   ├── routes/                 # Express REST Routes (/api/*)
│   ├── tests/                  # Jest & Supertest Backend Integration Tests
│   ├── utils/                  # AsyncHandler, TokenHelper, ApiResponse, Database Seeder
│   ├── validators/             # Request payload sanitizers and validators
│   ├── app.js                  # Express App, Security Middleware, & Route Mounts
│   ├── server.js               # Entry Point & Port Listener
│   └── package.json
│
├── .env.example                # Sample environment configuration
├── .gitignore                  # Git ignore rules
└── README.md                   # Project Documentation
```

---

## 💾 Database Schema & ER Diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o| CART : owns
    USER ||--o{ REVIEW : writes
    CATEGORY ||--o{ PRODUCT : categorizes
    PRODUCT ||--o{ REVIEW : receives
    ORDER ||--|{ ORDER_ITEM : contains
    CART ||--|{ CART_ITEM : holds

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role "user | admin"
        object address
        boolean isActive
    }

    PRODUCT {
        ObjectId _id PK
        string name
        string slug UK
        string description
        number price
        number discountPrice
        ObjectId category FK
        string brand
        number stock
        number ratings
        number numReviews
        boolean isFeatured
        boolean isActive
    }

    CATEGORY {
        ObjectId _id PK
        string name UK
        string slug UK
        string description
        string image
    }

    CART {
        ObjectId _id PK
        ObjectId user FK, UK
        array items
        number totalAmount
    }

    ORDER {
        ObjectId _id PK
        ObjectId user FK
        array items
        object shippingAddress
        object payment
        number subtotal
        number shippingCost
        number tax
        number totalPrice
        string orderStatus "pending | confirmed | processing | shipped | delivered | cancelled"
    }

    REVIEW {
        ObjectId _id PK
        ObjectId user FK
        ObjectId product FK
        number rating "1 - 5"
        string title
        string comment
        boolean isVerifiedPurchase
    }
```

---

## ⚡ Installation & Quick Start

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **MongoDB**: Local MongoDB instance running on `localhost:27017` or MongoDB Atlas URI.

### 2. Clone the Repository
```bash
git clone https://github.com/your-username/shopverse-ecommerce.git
cd shopverse-ecommerce
```

### 3. Backend Setup
```bash
cd server
npm install

# Create environment configuration
cp ../.env.example .env

# Seed initial admin, customer, products, and categories
npm run seed

# Start development server
npm run dev
```
*Backend runs on `http://localhost:5000`.*

### 4. Frontend Setup
```bash
cd ../client
npm install

# Start Vite development server
npm run dev
```
*Frontend opens at `http://localhost:5173`.*

---

## 🔑 Demo Accounts & Credentials

| Role | Email Address | Password | Permissions |
|---|---|---|---|
| **Administrator** | `admin@example.com` | `AdminPassword123!` | Full Admin Portal Access (`/admin`), Product/Category CRUD, Fulfillment, Users |
| **Customer** | `john@example.com` | `UserPassword123!` | Shopping, Cart Persistence, Checkout, Order Tracking, Product Reviews |

---

## 🌐 Complete REST API Documentation

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user `{ name, email, password }` |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT + set httpOnly cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Private | Retrieve authenticated user profile |

### 📦 Products (`/api/products`)
| Method | Endpoint | Access | Query Parameters | Description |
|---|---|---|---|---|
| `GET` | `/api/products` | Public | `page, limit, search, category, minPrice, maxPrice, sort, isFeatured` | Paginated product listing |
| `GET` | `/api/products/:id` | Public | — | Single product details by ID or slug |
| `POST` | `/api/products` | Admin | — | Create new product |
| `PUT` | `/api/products/:id` | Admin | — | Update existing product |
| `DELETE` | `/api/products/:id` | Admin | — | Delete product from catalog |

### 🏷️ Categories (`/api/categories`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/categories` | Public | List all store categories |
| `GET` | `/api/categories/:id` | Public | Single category details |
| `POST` | `/api/categories` | Admin | Create category `{ name, description, image }` |
| `PUT` | `/api/categories/:id` | Admin | Update category |
| `DELETE` | `/api/categories/:id` | Admin | Delete category |

### 🛒 Shopping Cart (`/api/cart`)
| Method | Endpoint | Access | Request Body | Description |
|---|---|---|---|---|
| `GET` | `/api/cart` | Private | — | Retrieve persistent user cart with server totals |
| `POST` | `/api/cart` | Private | `{ productId, quantity }` | Add item or increment quantity |
| `PUT` | `/api/cart/:productId` | Private | `{ quantity }` | Update line item quantity |
| `DELETE` | `/api/cart/:productId` | Private | — | Remove single product from cart |
| `DELETE` | `/api/cart` | Private | — | Clear all cart items |
| `POST` | `/api/cart/sync` | Private | `{ guestItems }` | Merge guest items into account cart on login |

### 📋 Orders & Checkout (`/api/orders`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Private | Create order from cart, deduct inventory, and clear cart |
| `GET` | `/api/orders/my-orders` | Private | Retrieve customer's past orders |
| `GET` | `/api/orders/:id` | Private | Retrieve single order receipt (owner or admin) |
| `PUT` | `/api/orders/:id/cancel` | Private | Cancel eligible order & restore product stock |
| `GET` | `/api/admin/orders` | Admin | Filter and search all store orders |
| `PUT` | `/api/admin/orders/:id/status` | Admin | Update fulfillment or payment status |

### 💳 Stripe Payments (`/api/payments`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/payments/create-checkout-session` | Private | Create Stripe Checkout session in cents from MongoDB prices |
| `POST` | `/api/payments/webhook` | Public (Raw) | Stripe signature-verified webhook handler for `checkout.session.completed` |
| `GET` | `/api/payments/verify/:sessionId` | Private | Verify return session and mark order paid |

### ⭐ Reviews & Ratings (`/api/products/:id/reviews`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/products/:productId/reviews` | Public | Get product reviews and 1–5 star distribution summary |
| `POST` | `/api/products/:productId/reviews` | Private | Submit review (auto-checks verified buyer order history) |
| `PUT` | `/api/reviews/:id` | Private | Edit review |
| `DELETE` | `/api/reviews/:id` | Private/Admin | Delete review & recalculate product average rating |
| `GET` | `/api/admin/reviews` | Admin | Paginated moderation list of all customer reviews |

### 📊 Admin Analytics & Users (`/api/admin`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard` | Admin | Aggregate gross revenue, order volume, monthly trends, and product stats |
| `GET` | `/api/admin/users` | Admin | Paginated customer directory |
| `PUT` | `/api/admin/users/:id` | Admin | Update user role (`admin` / `user`) or toggle account status |
| `DELETE` | `/api/admin/users/:id` | Admin | Delete user account |

---

## 🧪 Automated Testing

### Backend Test Suite (Jest + Supertest)
```bash
cd server
npm test
```
- Tests registration, password exclusion, duplicate rejection.
- Tests product catalog search, pagination, and non-admin authorization blocks (`403 Forbidden`).
- Tests inventory limit capping, order placement, and automatic cart clearance.

### Frontend Test Suite (Vitest + React Testing Library)
```bash
cd client
npm test
```
- Tests Redux cart reducer calculations, tax, and free shipping qualification.
- Tests ProductCard rendering, price formatting, and "Out of Stock" badges.
- Tests route security guards (`ProtectedRoute` & `AdminRoute`).

---

## 🚀 Deployment Guide

### Backend (Render, Railway, or Heroku)
1. Set Environment Variables in your host settings:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/shopverse`
   - `JWT_SECRET=<strong-32-character-secret>`
   - `STRIPE_SECRET_KEY=sk_test_...`
   - `CLIENT_URL=https://your-frontend-domain.vercel.app`
2. Set Build Command: `npm install`
3. Set Start Command: `node server.js`

### Frontend (Vercel or Netlify)
1. Set Root Directory to `client`
2. Set Build Command: `npm run build`
3. Set Output Directory: `dist`
4. Configure SPA rewrite rule (`/index.html` on `/*` fallback).

---

## 🔮 Future Enhancements
- [ ] Multi-currency international conversion.
- [ ] Customer Wishlist & Saved-for-Later item collections.
- [ ] Real-time order tracking notifications using WebSockets / Socket.io.
- [ ] Automated discount coupon codes and promotional rules engine.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.
