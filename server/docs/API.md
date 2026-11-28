# StockMate REST API Reference

Base URL: `https://api.stockmate.app/v1` (Development: `http://10.0.2.2:3000/api/v1`)

All authenticated endpoints require the header:
`Authorization: Bearer <ACCESS_TOKEN>`

---

## 1. Authentication
- `POST /auth/register` — Register owner/staff with shopId.
- `POST /auth/login` — Sign in and receive access/refresh tokens.
- `POST /auth/refresh` — Rotate refresh token and issue new access token.
- `POST /auth/logout` — Revoke active session tokens.
- `GET  /auth/me` — Retrieve current authenticated profile.

## 2. Products
- `GET    /products` — Paginated list with search, category filter, sorting.
- `GET    /products/:id` — Single product details.
- `GET    /products/barcode/:barcode` — Lookup product by barcode.
- `GET    /products/low-stock` — Retrieve products below `minimumStock`.
- `GET    /products/out-of-stock` — Retrieve products with zero stock.
- `POST   /products` — Create new product (Admin/Manager).
- `PUT    /products/:id` — Update product details (Admin/Manager).
- `DELETE /products/:id` — Delete product or archive if transactions exist.

## 3. Stock Operations
- `POST /stock/adjust` — Atomic stock adjustment (increase, decrease, set) with transaction log.
- `GET  /stock/movements` — Audit trail of stock movements.
- `GET  /stock/movements/product/:id` — Product-specific stock history.

## 4. Purchases
- `GET   /purchases` — List purchase orders.
- `POST  /purchases` — Create draft purchase order.
- `POST  /purchases/:id/receive` — Receive ordered items and increment inventory.
- `PATCH /purchases/:id/cancel` — Cancel draft/ordered purchase.

## 5. Sales & POS
- `GET  /sales` — List sales invoices.
- `POST /sales` — Create and complete sale with atomic stock deduction.
- `POST /sales/:id/return` — Process return and replenish stock.

## 6. Reports & Analytics
- `GET /reports/stock` — Inventory valuation, low/out-of-stock counts.
- `GET /reports/sales` — Revenue, gross profit, margin, top products by date range.
