import axiosClient from './axiosClient';

export const storeApi = {
  getStorefrontSettings: () => axiosClient.get('/api/storefront/settings').then((r) => r.data),
  getCollections: () => axiosClient.get('/api/collections').then((r) => r.data),
  getCategories: () => axiosClient.get('/api/categories').then((r) => r.data),
  getCategoryBySlug: (slug) => axiosClient.get(`/api/categories/slug/${slug}`).then((r) => r.data),
  getSubcategories: (categoryId) =>
    axiosClient.get('/api/subcategories', { params: categoryId ? { categoryId } : {} }).then((r) => r.data),
  getSubcategoryBySlug: (slug) => axiosClient.get(`/api/subcategories/slug/${slug}`).then((r) => r.data),
  getProducts: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    return axiosClient.get('/api/products', { params: cleanParams }).then((r) => r.data);
  },
  getProductById: (id) => axiosClient.get(`/api/products/${id}`).then((r) => r.data),
  getFilterMetadata: () => axiosClient.get('/api/products/filters').then((r) => r.data),
  placeOrder: (orderPayload) => axiosClient.post('/api/orders', orderPayload).then((r) => r.data),
  getOrderByNumber: (orderNumber) => axiosClient.get(`/api/orders/${orderNumber}`).then((r) => r.data),
};

