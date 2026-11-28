# StockMate Software Requirements Specification (SRS)

## 1. System Overview
**StockMate** is an enterprise-grade mobile inventory, supply chain, and order management platform built with React Native (Expo SDK 58, React Native 0.88, TypeScript) and Node.js/Express + MongoDB.

---

## 2. Architecture & Modules

### 2.1 Authentication & RBAC
- **Roles**:
  - `admin`: Complete system control (user creation/deletion, store configuration, inventory overrides, database audits).
  - `manager`: Catalog management, purchase orders, receiving, stock adjustments, financial and sales reporting.
  - `staff`: Point of Sale (POS), barcode scanning, view products, stock lookup.
  - `viewer`: Read-only access to catalogs, stock metrics, and reports.
- **Security**:
  - JWT Access Tokens (7-day validity).
  - Refresh Token Rotation (30-day validity) stored in `expo-secure-store`.
  - BCrypt password hashing (12 salt rounds).
  - Multi-tenant tenant/shop data isolation via `shopId` enforcement on all database queries and socket rooms.

### 2.2 Product & Category Management
- Unique SKU validation per shop.
- Optional unique barcode scanning per shop.
- Dynamic category tree with color coding and icon indicators.
- Soft-archive policy: Products with historical stock movements or transaction records cannot be permanently deleted.

### 2.3 Stock Operations & Valuation
- Movements tracked: `purchase`, `sale`, `adjustment`, `transfer_in`, `transfer_out`, `return_in`, `return_out`, `damage`, `loss`, `opening`.
- Strict atomic updates and ACID transactions in MongoDB.
- Rejection of negative inventory operations by default.
- Real-time stock alerts (low-stock threshold, out-of-stock count).

### 2.4 Purchases & Receiving
- Lifecycle: `draft` -> `ordered` -> `partial` -> `received` -> `cancelled`.
- Stock quantities only increase upon explicit, auditable receipt.
- Partial receiving support with tracking of pending balance.

### 2.5 Sales & Point of Sale (POS)
- Lifecycle: `draft` -> `completed` -> `returned` -> `cancelled`.
- Server-authoritative price and stock availability calculation.
- Support for multiple payment methods: Cash, UPI, Card, Bank Transfer, Credit.
- Return and refund flow with automatic stock replenishment.

### 2.6 Offline Synchronization & Local Storage
- SQLite (`expo-sqlite`) local storage for caching catalog data.
- Idempotent sync queue with automatic retry mechanisms (max 3 retries) and network status detection (`@react-native-community/netinfo`).

### 2.7 Real-Time Synchronization
- Socket.IO authenticated channels scoped to `shopId`.
- Live event broadcasts: `stock:updated`, `sale:created`, `purchase:updated`.
