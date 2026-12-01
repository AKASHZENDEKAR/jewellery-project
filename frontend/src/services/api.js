// Base URL defaults to '/api' (proxied by Vite to http://127.0.0.1:8000)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const TOKEN_STORAGE_KEY = 'aurelia_auth_token';
const USER_STORAGE_KEY = 'aurelia_auth_user';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

// Convert DRF error objects into a readable single-line message
function extractErrorMessage(data, statusCode) {
  if (!data) return `Request failed (${statusCode})`;
  if (typeof data.detail === 'string') return data.detail;
  if (typeof data.message === 'string') return data.message;
  if (typeof data === 'object') {
    const firstKey = Object.keys(data)[0];
    if (firstKey) {
      const val = data[firstKey];
      if (Array.isArray(val) && val.length > 0) {
        return `${firstKey}: ${val[0]}`;
      }
      if (typeof val === 'string') {
        return `${firstKey}: ${val}`;
      }
    }
  }
  return `Request failed (${statusCode})`;
}

// Reusable Fetch API helper that automatically attaches Token auth header
export async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = { ...(options.headers || {}) };

  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Token ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(data, response.status));
  }
  return data;
}

export function checkBackendHealth() {
  return apiRequest('/health/');
}

export function fetchCategories(mainOnly = true) {
  return apiRequest(`/categories/?main_only=${mainOnly ? 'true' : 'false'}`);
}

export function fetchCategoryDetail(slugOrId) {
  return apiRequest(`/categories/${encodeURIComponent(slugOrId)}/`);
}

export function fetchProducts(params = {}) {
  const query = new URLSearchParams();
  if (params.metal) query.set('metal', params.metal);
  if (params.category) query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  if (params.featured) query.set('featured', 'true');
  if (params.new_arrival) query.set('new_arrival', 'true');
  if (params.best_seller) query.set('best_seller', 'true');
  if (params.sort) query.set('sort', params.sort);

  const qs = query.toString();
  return apiRequest(`/products/${qs ? `?${qs}` : ''}`);
}

export function fetchProductDetail(slugOrId) {
  return apiRequest(`/products/${encodeURIComponent(slugOrId)}/`);
}

export function registerUser(payload) {
  return apiRequest('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload) {
  return apiRequest('/auth/login/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutUser() {
  return apiRequest('/auth/logout/', { method: 'POST' });
}

export function fetchCurrentUser() {
  return apiRequest('/auth/me/');
}

export function updateUserProfile(payload) {
  return apiRequest('/auth/me/', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function fetchCart() {
  return apiRequest('/cart/');
}

export function addToCart(productId, quantity = 1) {
  return apiRequest('/cart/add/', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, quantity }),
  });
}

export function updateCartItem(itemId, quantity) {
  return apiRequest(`/cart/items/${itemId}/`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(itemId) {
  return apiRequest(`/cart/items/${itemId}/`, {
    method: 'DELETE',
  });
}

export function fetchWishlist() {
  return apiRequest('/wishlist/');
}

export function addToWishlist(productId) {
  return apiRequest('/wishlist/add/', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  });
}

export function removeFromWishlist(productId) {
  return apiRequest(`/wishlist/${productId}/`, {
    method: 'DELETE',
  });
}

export function placeOrder(payload) {
  return apiRequest('/orders/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchOrders() {
  return apiRequest('/orders/');
}

export function fetchOrderDetail(orderNumber) {
  return apiRequest(`/orders/${encodeURIComponent(orderNumber)}/`);
}

export function simulateOrderPayment(orderNumber, outcome, method) {
  return apiRequest(`/orders/${encodeURIComponent(orderNumber)}/pay/`, {
    method: 'POST',
    body: JSON.stringify({ outcome, method }),
  });
}

// Admin API helpers
export function fetchAdminStats() {
  return apiRequest('/admin/stats/');
}

export function fetchAdminProducts(params = {}) {
  const query = new URLSearchParams();
  if (params.metal) query.set('metal', params.metal);
  if (params.search) query.set('search', params.search);
  const qs = query.toString();
  return apiRequest(`/admin/products/${qs ? `?${qs}` : ''}`);
}

export function createAdminProduct(formData) {
  return apiRequest('/admin/products/', {
    method: 'POST',
    body: formData,
  });
}

export function updateAdminProduct(productId, formData) {
  return apiRequest(`/admin/products/${productId}/`, {
    method: 'PATCH',
    body: formData,
  });
}

export function deleteAdminProduct(productId) {
  return apiRequest(`/admin/products/${productId}/`, {
    method: 'DELETE',
  });
}

export function fetchAdminCategories() {
  return apiRequest('/admin/categories/');
}

export function createAdminCategory(payload) {
  return apiRequest('/admin/categories/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminCategory(categoryId, payload) {
  return apiRequest(`/admin/categories/${categoryId}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteAdminCategory(categoryId) {
  return apiRequest(`/admin/categories/${categoryId}/`, {
    method: 'DELETE',
  });
}

export function fetchAdminOrders(params = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);
  const qs = query.toString();
  return apiRequest(`/admin/orders/${qs ? `?${qs}` : ''}`);
}

export function updateAdminOrderStatus(orderNumber, orderStatus) {
  return apiRequest(`/admin/orders/${encodeURIComponent(orderNumber)}/status/`, {
    method: 'PATCH',
    body: JSON.stringify({ order_status: orderStatus }),
  });
}

export function fetchAdminCustomers(search = '') {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  return apiRequest(`/admin/customers/${qs}`);
}

export function formatPrice(amount) {
  const numeric = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
}
