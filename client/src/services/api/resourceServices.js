import { get, post, put, del } from './apiClient';















// ── Products ─────────────────────────────────────────────────────────────────
export const productService = {
  getAll: (params) =>
  get('/products', params),
  getById: (id) => get(`/products/${id}`),
  getByBarcode: (barcode) => get(`/products/barcode/${barcode}`),
  create: (data) =>
  post('/products', data),
  update: (id, data) => put(`/products/${id}`, data),
  delete: (id) => del(`/products/${id}`),
  getLowStock: () => get('/products/low-stock'),
  getOutOfStock: () => get('/products/out-of-stock'),
  uploadImage: async (id, formData) => {
    const { default: apiClient } = await import('./apiClient');
    const response = await apiClient.post(
      `/products/${id}/image`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
  }
};

// ── Categories ───────────────────────────────────────────────────────────────
export const categoryService = {
  getAll: (params) =>
  get('/categories', params),
  getById: (id) => get(`/categories/${id}`),
  create: (data) =>
  post('/categories', data),
  update: (id, data) => put(`/categories/${id}`, data),
  delete: (id) => del(`/categories/${id}`)
};

// ── Suppliers ─────────────────────────────────────────────────────────────────
export const supplierService = {
  getAll: (params) =>
  get('/suppliers', params),
  getById: (id) => get(`/suppliers/${id}`),
  create: (data) =>
  post('/suppliers', data),
  update: (id, data) => put(`/suppliers/${id}`, data),
  delete: (id) => del(`/suppliers/${id}`)
};

// ── Stock ─────────────────────────────────────────────────────────────────────
export const stockService = {
  getMovements: (params) =>
  get('/stock/movements', params),
  getMovementsByProduct: (productId, params) =>
  get(
    `/stock/movements/product/${productId}`,
    params
  ),
  adjust: (adjustment) => post('/stock/adjust', adjustment),
  transfer: (data) =>
  post('/stock/transfer', data)
};

// ── Purchases ─────────────────────────────────────────────────────────────────
export const purchaseService = {
  getAll: (params) =>
  get('/purchases', params),
  getById: (id) => get(`/purchases/${id}`),
  create: (data) =>
  post('/purchases', data),
  update: (id, data) => put(`/purchases/${id}`, data),
  delete: (id) => del(`/purchases/${id}`),
  receive: (id, receivedItems) =>
  post(`/purchases/${id}/receive`, { items: receivedItems })
};

// ── Sales ─────────────────────────────────────────────────────────────────────
export const saleService = {
  getAll: (params) =>
  get('/sales', params),
  getById: (id) => get(`/sales/${id}`),
  create: (data) =>
  post('/sales', data),
  update: (id, data) => put(`/sales/${id}`, data),
  delete: (id) => del(`/sales/${id}`),
  processReturn: (id, items) =>
  post(`/sales/${id}/return`, { items })
};

// ── Reports ───────────────────────────────────────────────────────────────────
export const reportService = {
  getSalesReport: (params) =>
  get('/reports/sales', params),
  getStockReport: () => get('/reports/stock'),
  getPurchaseReport: (params) =>
  get('/reports/purchases', params),
  exportSales: (params) =>
  get('/reports/sales/export', params)
};