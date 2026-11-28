# StockMate Database Schema & Data Models

## 1. Entity-Relationship Overview

```
 [Shop] (1) ──── (N) [User]
    │
    ├─────────── (N) [Product] ──── (1) [Category]
    │                 │    │
    │                 │    └─────── (1) [Supplier]
    │                 │
    │                 └──────────── (N) [StockMovement]
    │
    ├─────────── (N) [Purchase] ─── (N) [PurchaseItem]
    │
    ├─────────── (N) [Sale] ─────── (N) [SaleItem]
    │
    └─────────── (N) [Notification]
```

---

## 2. Collections & Indexes

### 2.1 `users`
- `shopId`: ObjectId (Ref: Shop)
- `email`: String (lowercase, trimmed)
- `password`: String (hashed with bcrypt, excluded in JSON serialization)
- `role`: Enum `['admin', 'manager', 'staff']`
- **Indexes**:
  - `{ email: 1, shopId: 1 }` (unique)
  - `{ shopId: 1 }`

### 2.2 `products`
- `shopId`: ObjectId (Ref: Shop)
- `sku`: String (uppercase, trimmed)
- `barcode`: String (optional, trimmed)
- `currentStock`: Number (min: 0)
- `costPrice`: Number (min: 0)
- `sellingPrice`: Number (min: 0)
- **Indexes**:
  - `{ shopId: 1, sku: 1 }` (unique)
  - `{ shopId: 1, barcode: 1 }` (sparse)
  - `{ shopId: 1, name: 'text', sku: 'text', description: 'text' }`

### 2.3 `stockmovements`
- `shopId`: ObjectId
- `productId`: ObjectId (Ref: Product)
- `movementType`: Enum
- `quantity`: Number (signed integer)
- `previousStock`: Number
- `newStock`: Number
- `idempotencyKey`: String (sparse, unique)
- **Indexes**:
  - `{ shopId: 1, productId: 1, createdAt: -1 }`
  - `{ idempotencyKey: 1 }` (unique, sparse)
