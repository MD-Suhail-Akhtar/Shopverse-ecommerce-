# 🗄️ Database Architecture & Entity Relationships

This document outlines the MongoDB schema definitions, constraints, indexes, and entity relationship mappings in **ShopVerse**.

---

## 📊 Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : "places (1:N)"
    USER ||--o| CART : "owns (1:1)"
    USER ||--o{ REVIEW : "authors (1:N)"
    CATEGORY ||--o{ PRODUCT : "groups (1:N)"
    PRODUCT ||--o{ REVIEW : "evaluates (1:N)"
    ORDER ||--|{ ORDER_ITEM : "contains (1:N)"
    CART ||--|{ CART_ITEM : "holds (1:N)"
```

---

## 📑 Collection Specifications

### 1. `users` Collection
Stores customer and administrator profile credentials and addresses.

| Field | Type | Constraint | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique MongoDB document identifier |
| `name` | String | Required, max: 50 | Full name of the user |
| `email` | String | Required, Unique, Index | Case-insensitive email address |
| `password` | String | Required, min: 6, `select: false` | 12-round salted bcrypt hash |
| `role` | String | Enum: `['user', 'admin']` | Authorization access level |
| `avatar` | String | Default: `""` | User avatar image URL |
| `phone` | String | Default: `""` | Contact phone number |
| `address` | Object | Embedded | `{ street, city, state, postalCode, country }` |
| `isActive` | Boolean | Default: `true` | Account active / disabled flag |
| `createdAt` | Date | Timestamp | Registration timestamp |
| `updatedAt` | Date | Timestamp | Last modified timestamp |

---

### 2. `products` Collection
Main inventory collection with text searching and virtual pricing.

| Field | Type | Constraint | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Product identifier |
| `name` | String | Required, Index | Name of the product |
| `slug` | String | Required, Unique, Index | URL-friendly slug identifier |
| `description` | String | Required | Full product description |
| `price` | Number | Required, min: 0 | Standard retail price |
| `discountPrice` | Number | Default: 0 | Promotional sale price |
| `category` | ObjectId | Ref: `Category`, Required | Foreign key reference to collection category |
| `brand` | String | Default: `""` | Manufacturer brand name |
| `stock` | Number | Required, min: 0 | Remaining warehouse stock units |
| `ratings` | Number | Default: 0, min: 0, max: 5 | Computed average star score |
| `numReviews` | Number | Default: 0 | Total count of submitted reviews |
| `images` | Array | Array of `{ url, alt }` | Photo gallery URLs |
| `isFeatured` | Boolean | Default: `false` | Featured on homepage banner |
| `isActive` | Boolean | Default: `true` | Visibility state in catalog |

---

### 3. `orders` Collection
Order lifecycle, fulfillment, and payment tracking.

| Field | Type | Constraint | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Order receipt number |
| `user` | ObjectId | Ref: `User`, Required, Index | Purchasing customer reference |
| `items` | Array | Required, min: 1 | Itemized list of `{ product, name, price, quantity, image }` |
| `shippingAddress` | Object | Required | `{ fullName, email, phone, street, city, state, postalCode, country }` |
| `payment` | Object | Embedded | `{ method: 'stripe'|'cod', status: 'pending'|'paid'|'failed'|'refunded', stripeSessionId, paidAt }` |
| `subtotal` | Number | Required | Sum of line items calculated server-side |
| `shippingCost` | Number | Default: 0 | Flat fee ($9.99) or free over $100 |
| `tax` | Number | Default: 0 | 8% estimated sales tax |
| `totalPrice` | Number | Required | Final authoritative amount charged |
| `orderStatus` | String | Enum: `['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']` | Fulfillment state |
| `deliveredAt` | Date | Optional | Timestamp when marked delivered |
| `cancelledAt` | Date | Optional | Timestamp when cancelled |
