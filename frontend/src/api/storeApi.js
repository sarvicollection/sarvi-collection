import axiosClient, { registerCacheInvalidator } from './axiosClient';

const META_CACHE_TTL_MS = 2 * 60 * 1000;
const PRODUCT_CACHE_TTL_MS = 45 * 1000;

const responseCache = new Map();
const inFlightRequests = new Map();

export function clearStoreCache() {
  responseCache.clear();
  inFlightRequests.clear();
}

registerCacheInvalidator(clearStoreCache);

function cachedGet(key, ttlMs, fetcher) {
  const now = Date.now();
  const cached = responseCache.get(key);
  if (cached && cached.expiresAt > now) {
    return Promise.resolve(cached.data);
  }

  const pending = inFlightRequests.get(key);
  if (pending) {
    return pending;
  }

  const req = fetcher()
    .then((data) => {
      responseCache.set(key, { data, expiresAt: Date.now() + ttlMs });
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, req);
  return req;
}

function buildProductsKey(cleanParams) {
  const sorted = Object.keys(cleanParams)
    .sort()
    .map((k) => `${k}=${cleanParams[k]}`)
    .join('&');
  return `products:${sorted}`;
}

export const storeApi = {
  getStorefrontSettings: () =>
    cachedGet('storefront:settings', META_CACHE_TTL_MS, () =>
      axiosClient.get('/api/storefront/settings').then((r) => r.data)
    ),
  getCollections: () =>
    cachedGet('collections:active', META_CACHE_TTL_MS, () =>
      axiosClient.get('/api/collections').then((r) => r.data)
    ),
  getCategories: () =>
    cachedGet('categories:active', META_CACHE_TTL_MS, () =>
      axiosClient.get('/api/categories').then((r) => r.data)
    ),
  getCategoryBySlug: (slug) =>
    cachedGet(`category:slug:${slug}`, META_CACHE_TTL_MS, () =>
      axiosClient.get(`/api/categories/slug/${slug}`).then((r) => r.data)
    ),
  getSubcategories: (categoryId) =>
    cachedGet(`subcategories:${categoryId || 'all'}`, META_CACHE_TTL_MS, () =>
      axiosClient
        .get('/api/subcategories', { params: categoryId ? { categoryId } : {} })
        .then((r) => r.data)
    ),
  getSubcategoryBySlug: (slug) =>
    cachedGet(`subcategory:slug:${slug}`, META_CACHE_TTL_MS, () =>
      axiosClient.get(`/api/subcategories/slug/${slug}`).then((r) => r.data)
    ),
  getProducts: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    return cachedGet(buildProductsKey(cleanParams), PRODUCT_CACHE_TTL_MS, () =>
      axiosClient.get('/api/products', { params: cleanParams }).then((r) => r.data)
    );
  },
  getProductById: (id) =>
    cachedGet(`product:${id}`, PRODUCT_CACHE_TTL_MS, () =>
      axiosClient.get(`/api/products/${id}`).then((r) => r.data)
    ),
  getFilterMetadata: () =>
    cachedGet('products:filters', META_CACHE_TTL_MS, () =>
      axiosClient.get('/api/products/filters').then((r) => r.data)
    ),
  placeOrder: (orderPayload) =>
    axiosClient.post('/api/orders', orderPayload).then((r) => {
      clearStoreCache();
      return r.data;
    }),
  getOrderByNumber: (orderNumber) => axiosClient.get(`/api/orders/${orderNumber}`).then((r) => r.data),
};

