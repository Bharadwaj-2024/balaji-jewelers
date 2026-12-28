// lib/api.ts — Axios instance with interceptors
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Handle 401 — redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('bj_user');
    }
    return Promise.reject(err);
  }
);

export default api;

// Each object below groups frontend calls by backend route prefix. Components
// use these helpers instead of constructing URLs or Axios requests themselves.
// ── API helpers ────────────────────────────────────────────

// Lightweight client-side TTL cache & in-flight deduplication for static/slow-changing reads
type CacheEntry<T> = { value: T; expiresAt: number };
const responseCache = new Map<string, CacheEntry<any>>();
const inFlightRequests = new Map<string, Promise<any>>();

function cachedGet<T>(key: string, fetcher: () => Promise<T>, ttlMs: number): Promise<T> {
  const now = Date.now();
  const hit = responseCache.get(key);
  if (hit && hit.expiresAt > now) {
    return Promise.resolve(hit.value);
  }
  const pending = inFlightRequests.get(key);
  if (pending) return pending;

  const promise = fetcher()
    .then((res) => {
      responseCache.set(key, { value: res, expiresAt: Date.now() + ttlMs });
      return res;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
}

export function invalidateApiCache(prefix?: string) {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) responseCache.delete(key);
  }
}

export const authAPI = {
  register:        (data: any)           => api.post('/auth/register', data),
  login:           (data: any)           => api.post('/auth/login', data),
  googleLogin:     (credential: string)  => api.post('/auth/google', { credential }),
  logout:          ()                    => api.post('/auth/logout'),
  me:              ()                    => api.get('/auth/me'),
  updateProfile:   (data: any)           => api.put('/auth/update-profile', data),
  changePassword:  (data: any)           => api.put('/auth/change-password', data),
};

export const productsAPI = {
  getAll:    (params?: any, signal?: AbortSignal) => api.get('/products', { params, signal }),
  getById:   (id: number | string)       => api.get(`/products/${id}`),
  create:    (data: any)                 => api.post('/products', data).then(r => { invalidateApiCache('categories'); return r; }),
  update:    (id: number, data: any)     => api.put(`/products/${id}`, data).then(r => { invalidateApiCache('categories'); return r; }),
  delete:    (id: number)                => api.delete(`/products/${id}`).then(r => { invalidateApiCache('categories'); return r; }),
  uploadImages: (id: number, form: FormData) => api.post(`/products/${id}/images`, form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteImage: (id: number, imageId: number) => api.delete(`/products/${id}/images/${imageId}`),
};

export const cartAPI = {
  get:     ()                            => api.get('/cart'),
  add:     (product_id: number, quantity?: number) => api.post('/cart/add', { product_id, quantity }),
  update:  (id: number, quantity: number) => api.put(`/cart/update/${id}`, { quantity }),
  remove:  (id: number)                  => api.delete(`/cart/remove/${id}`),
  clear:   ()                            => api.delete('/cart/clear'),
};

export const wishlistAPI = {
  get:    ()                             => api.get('/wishlist'),
  add:    (product_id: number)           => api.post('/wishlist/add', { product_id }),
  remove: (productId: number)            => api.delete(`/wishlist/remove/${productId}`),
};

export const ordersAPI = {
  create:     (data: any)               => api.post('/orders', data),
  getMy:      ()                        => api.get('/orders'),
  getById:    (id: string | number)     => api.get(`/orders/${id}`),
  updateStatus: (id: number, data: any) => api.put(`/orders/${id}/status`, data),
  getAll:     (params?: any)            => api.get('/admin/orders', { params }),
};

export const reviewsAPI = {
  get:  (productId: number | string)    => api.get(`/reviews/${productId}`),
  add:  (productId: number | string, data: any) => api.post(`/reviews/${productId}`, data),
};

export const goldRatesAPI = {
  get:    ()                            => cachedGet('gold-rates', () => api.get('/gold-rates'), 5 * 60 * 1000),
  update: (data: any)                   => api.put('/gold-rates', data).then(r => { invalidateApiCache('gold-rates'); return r; }),
};

export const addressesAPI = {
  get:    ()                            => api.get('/addresses'),
  add:    (data: any)                   => api.post('/addresses', data),
  update: (id: number, data: any)       => api.put(`/addresses/${id}`, data),
  delete: (id: number)                  => api.delete(`/addresses/${id}`),
};

export const categoriesAPI = {
  get:    ()                            => cachedGet('categories', () => api.get('/categories'), 5 * 60 * 1000),
  create: (data: any)                   => api.post('/categories', data).then(r => { invalidateApiCache('categories'); return r; }),
};

export const adminAPI = {
  stats: ()                             => api.get('/admin/stats'),
  users: ()                             => api.get('/admin/users'),
};

export const couponsAPI = {
  validate: (code: string, order_total: number) => api.post('/coupons/validate', { code, order_total }),
};

// ── Formatting Helpers ─────────────────────────────────────

export const formatPrice = (n: number) =>
  '₹' + Number(n).toLocaleString('en-IN');

export const calcProductPrice = (
  goldWeight: number,
  purity: string,
  makingCharges: number,
  rates: { rate_22k: number; rate_18k: number; rate_14k: number }
): number => {
  const rate = Number(purity === '22k' ? rates.rate_22k : purity === '18k' ? rates.rate_18k : rates.rate_14k);
  return Math.round(Number(goldWeight) * rate + Number(makingCharges));
};
