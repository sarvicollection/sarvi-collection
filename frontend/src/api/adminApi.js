import axiosClient from './axiosClient';

export const adminApi = {
  login: (credentials) => axiosClient.post('/api/auth/login', credentials).then((r) => r.data),
  getMe: () => axiosClient.get('/api/auth/me').then((r) => r.data),
  changePassword: (data) => axiosClient.post('/api/auth/change-password', data).then((r) => r.data),
  getDashboardStats: () => axiosClient.get('/api/admin/dashboard/stats').then((r) => r.data),

  // Collections
  getCollections: () => axiosClient.get('/api/admin/collections').then((r) => r.data),
  createCollection: (data) => axiosClient.post('/api/admin/collections', data).then((r) => r.data),
  updateCollection: (id, data) => axiosClient.put(`/api/admin/collections/${id}`, data).then((r) => r.data),
  deleteCollection: (id) => axiosClient.delete(`/api/admin/collections/${id}`),
  uploadCollectionImage: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient
      .post(`/api/admin/collections/${id}/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  // Categories
  getCategories: () => axiosClient.get('/api/admin/categories').then((r) => r.data),
  createCategory: (data) => axiosClient.post('/api/admin/categories', data).then((r) => r.data),
  updateCategory: (id, data) => axiosClient.put(`/api/admin/categories/${id}`, data).then((r) => r.data),
  deleteCategory: (id) => axiosClient.delete(`/api/admin/categories/${id}`),
  uploadCategoryImage: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient
      .post(`/api/admin/categories/${id}/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  // Subcategories
  getSubcategories: (categoryId) =>
    axiosClient.get('/api/admin/subcategories', { params: categoryId ? { categoryId } : {} }).then((r) => r.data),
  createSubcategory: (data) => axiosClient.post('/api/admin/subcategories', data).then((r) => r.data),
  updateSubcategory: (id, data) => axiosClient.put(`/api/admin/subcategories/${id}`, data).then((r) => r.data),
  deleteSubcategory: (id) => axiosClient.delete(`/api/admin/subcategories/${id}`),

  // Products
  getProducts: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    return axiosClient.get('/api/admin/products', { params: cleanParams }).then((r) => r.data);
  },
  getProductById: (id) => axiosClient.get(`/api/products/${id}`).then((r) => r.data),
  getProductByBarcode: (barcode) =>
    axiosClient.get(`/api/admin/products/barcode/${encodeURIComponent(barcode)}`).then((r) => r.data),
  createProduct: (data) => axiosClient.post('/api/admin/products', data).then((r) => r.data),
  updateProduct: (id, data) => axiosClient.put(`/api/admin/products/${id}`, data).then((r) => r.data),
  deleteProduct: (id) => axiosClient.delete(`/api/admin/products/${id}`),
  updateInventory: (id, data) => axiosClient.patch(`/api/admin/products/${id}/inventory`, data).then((r) => r.data),
  uploadProductImages: (productId, files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return axiosClient
      .post(`/api/admin/products/${productId}/images/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  deleteImage: (imageId) => axiosClient.delete(`/api/admin/images/${imageId}`),

  // POS Billing & Sales History
  createBill: (data) => axiosClient.post('/api/admin/bills', data).then((r) => r.data),
  getBills: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    return axiosClient.get('/api/admin/bills', { params: cleanParams }).then((r) => r.data);
  },
  getBillById: (id) => axiosClient.get(`/api/admin/bills/${id}`).then((r) => r.data),
  updateBill: (id, data) => axiosClient.put(`/api/admin/bills/${id}`, data).then((r) => r.data),
  deleteBill: (id) => axiosClient.delete(`/api/admin/bills/${id}`),

  // Online Orders
  getOrders: () => axiosClient.get('/api/admin/orders').then((r) => r.data),
  updateOrderStatus: (id, status) =>
    axiosClient.patch(`/api/admin/orders/${id}/status`, { status }).then((r) => r.data),

  // Settings & Backup
  getSettings: () => axiosClient.get('/api/admin/settings').then((r) => r.data),
  updateSettings: (data) => axiosClient.put('/api/admin/settings', data).then((r) => r.data),
  uploadBannerImage: (type, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient
      .post(`/api/admin/settings/image/${type}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  deleteBannerImage: (type) => axiosClient.delete(`/api/admin/settings/image/${type}`).then((r) => r.data),
  verifyPrivacyPin: (pin) =>
    axiosClient.post('/api/admin/settings/verify-pin', { pin }).then((r) => r.data),
  updatePrivacyPin: (data) =>
    axiosClient.put('/api/admin/settings/pin', data).then((r) => r.data),
  exportBackup: () => axiosClient.get('/api/admin/backup/export').then((r) => r.data),
  restoreBackup: (data) => axiosClient.post('/api/admin/backup/restore', data).then((r) => r.data),
};
