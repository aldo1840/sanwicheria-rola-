import { localApi } from './localFallback.js';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

// GitHub Pages (*.github.io) is a static host with no Node/Express backend.
// When hosted there (or on any static server where /api is unavailable),
// we seamlessly operate using the built-in browser persistence fallback.
let staticMode =
  typeof window !== 'undefined' &&
  (window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:');

async function remoteRequest(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? JSON_HEADERS : {}),
      ...(options.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const err = new Error('NO_BACKEND');
    err.code = 'NO_BACKEND';
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

async function callHybrid(remoteFn, fallbackFn) {
  if (staticMode) return fallbackFn();
  try {
    return await remoteFn();
  } catch (err) {
    if (err.code === 'NO_BACKEND' || err.name === 'TypeError') {
      staticMode = true;
      return fallbackFn();
    }
    throw err;
  }
}

export const api = {
  isStaticMode: () => staticMode,

  // Public
  getCatalog: () =>
    callHybrid(
      () => remoteRequest('/api/public/catalog'),
      () => localApi.getCatalog()
    ),
  createOrder: (payload) =>
    callHybrid(
      () =>
        remoteRequest('/api/public/orders', { method: 'POST', body: JSON.stringify(payload) }),
      () => localApi.createOrder(payload)
    ),

  // Auth
  getSession: () =>
    callHybrid(
      () => remoteRequest('/api/auth/me'),
      () => localApi.getSession()
    ),
  login: (email, password) =>
    callHybrid(
      () =>
        remoteRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }),
      () => localApi.login(email, password)
    ),
  logout: () =>
    callHybrid(
      () => remoteRequest('/api/auth/logout', { method: 'POST' }),
      () => localApi.logout()
    ),
  changePassword: (currentPassword, newPassword) =>
    callHybrid(
      () =>
        remoteRequest('/api/auth/change-password', {
          method: 'POST',
          body: JSON.stringify({ currentPassword, newPassword }),
        }),
      () => localApi.changePassword(currentPassword, newPassword)
    ),

  // Admin
  getAdminState: () =>
    callHybrid(
      () => remoteRequest('/api/admin/state'),
      () => localApi.getAdminState()
    ),
  updateSettings: (payload) =>
    callHybrid(
      () =>
        remoteRequest('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
      () => localApi.updateSettings(payload)
    ),
  uploadImage: (dataUrl) =>
    callHybrid(
      () => remoteRequest('/api/admin/upload', { method: 'POST', body: JSON.stringify({ dataUrl }) }),
      () => localApi.uploadImage(dataUrl)
    ),

  createProduct: (payload) =>
    callHybrid(
      () =>
        remoteRequest('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
      () => localApi.createProduct(payload)
    ),
  updateProduct: (id, payload) =>
    callHybrid(
      () =>
        remoteRequest(`/api/admin/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      () => localApi.updateProduct(id, payload)
    ),
  deleteProduct: (id) =>
    callHybrid(
      () => remoteRequest(`/api/admin/products/${id}`, { method: 'DELETE' }),
      () => localApi.deleteProduct(id)
    ),

  createCategory: (payload) =>
    callHybrid(
      () =>
        remoteRequest('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
      () => localApi.createCategory(payload)
    ),
  updateCategory: (id, payload) =>
    callHybrid(
      () =>
        remoteRequest(`/api/admin/categories/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      () => localApi.updateCategory(id, payload)
    ),
  deleteCategory: (id) =>
    callHybrid(
      () => remoteRequest(`/api/admin/categories/${id}`, { method: 'DELETE' }),
      () => localApi.deleteCategory(id)
    ),

  createAderezo: (payload) =>
    callHybrid(
      () =>
        remoteRequest('/api/admin/aderezos', { method: 'POST', body: JSON.stringify(payload) }),
      () => localApi.createAderezo(payload)
    ),
  updateAderezo: (id, payload) =>
    callHybrid(
      () =>
        remoteRequest(`/api/admin/aderezos/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      () => localApi.updateAderezo(id, payload)
    ),
  deleteAderezo: (id) =>
    callHybrid(
      () => remoteRequest(`/api/admin/aderezos/${id}`, { method: 'DELETE' }),
      () => localApi.deleteAderezo(id)
    ),

  createBranch: (payload) =>
    callHybrid(
      () =>
        remoteRequest('/api/admin/branches', { method: 'POST', body: JSON.stringify(payload) }),
      () => localApi.createBranch(payload)
    ),
  updateBranch: (id, payload) =>
    callHybrid(
      () =>
        remoteRequest(`/api/admin/branches/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      () => localApi.updateBranch(id, payload)
    ),
  deleteBranch: (id) =>
    callHybrid(
      () => remoteRequest(`/api/admin/branches/${id}`, { method: 'DELETE' }),
      () => localApi.deleteBranch(id)
    ),

  updateOrderStatus: (id, status) =>
    callHybrid(
      () =>
        remoteRequest(`/api/admin/orders/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }),
      () => localApi.updateOrderStatus(id, status)
    ),
  deleteOrder: (id) =>
    callHybrid(
      () => remoteRequest(`/api/admin/orders/${id}`, { method: 'DELETE' }),
      () => localApi.deleteOrder(id)
    ),
};
