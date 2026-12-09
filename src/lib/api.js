const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? JSON_HEADERS : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Public
  getCatalog: () => request('/api/public/catalog'),
  createOrder: (payload) =>
    request('/api/public/orders', { method: 'POST', body: JSON.stringify(payload) }),

  // Auth
  getSession: () => request('/api/auth/me'),
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  changePassword: (currentPassword, newPassword) =>
    request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // Admin
  getAdminState: () => request('/api/admin/state'),
  updateSettings: (payload) =>
    request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  uploadImage: (dataUrl) =>
    request('/api/admin/upload', { method: 'POST', body: JSON.stringify({ dataUrl }) }),

  createProduct: (payload) =>
    request('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/api/admin/products/${id}`, { method: 'DELETE' }),

  createCategory: (payload) =>
    request('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/api/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id) => request(`/api/admin/categories/${id}`, { method: 'DELETE' }),

  createAderezo: (payload) =>
    request('/api/admin/aderezos', { method: 'POST', body: JSON.stringify(payload) }),
  updateAderezo: (id, payload) =>
    request(`/api/admin/aderezos/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAderezo: (id) => request(`/api/admin/aderezos/${id}`, { method: 'DELETE' }),

  createBranch: (payload) =>
    request('/api/admin/branches', { method: 'POST', body: JSON.stringify(payload) }),
  updateBranch: (id, payload) =>
    request(`/api/admin/branches/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBranch: (id) => request(`/api/admin/branches/${id}`, { method: 'DELETE' }),

  updateOrderStatus: (id, status) =>
    request(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteOrder: (id) => request(`/api/admin/orders/${id}`, { method: 'DELETE' }),
};
