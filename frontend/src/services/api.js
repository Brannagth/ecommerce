// ════════════════════════════════════════
// services/api.js — llamadas  backend
// ════════════════════════════════════════

const BASE = '/api';

async function request(path, options = {}) {
  const token   = localStorage.getItem('admin_token');
  const headers = { ...options.headers };


  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res  = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error en la API');
  return data;
}

// ── Productos ──
export const productsApi = {
  getAll: () => request('/products'),
  getOne: (id) => request(`/products/${id}`),

  // Crea producto con imágenes 
  createWithImages: (formData) =>
    request('/products', { method: 'POST', body: formData }),

  // Actualiza sin imágenes
  update: (id, body) =>
    request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),

  // Agrega imágenes 
  addImages: (id, formData) =>
    request(`/products/${id}/images`, { method: 'POST', body: formData }),

  // Elimina imagen 
  deleteImage: (productId, imageId) =>
    request(`/products/${productId}/images/${imageId}`, { method: 'DELETE' }),

  remove: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};

// ── Órdenes ──
export const ordersApi = {
  create:       (body)          => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getAll:       ()              => request('/orders'),
  getOne:       (id)            => request(`/orders/${id}`),
  updateStatus: (id, status)    => request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

// ── Auth ──
export const authApi = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
};
