const BASE = import.meta.env.VITE_API_URL || '/api'
const authHeaders = () => {
  const t = localStorage.getItem('istile_token')
  return t ? { Authorization: `Bearer ${t}` } : {}
}

async function request(path, opts = {}) {
  const res = await fetch(BASE + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...authHeaders(), ...(opts.headers || {}) },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`)
  return data
}

export const api = {
  login: (login, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ login, password }) }),
  me: () => request('/auth/me'),
  changePassword: (oldPassword, newPassword) => request('/auth/change-password', {
    method: 'PATCH',
    body: JSON.stringify({ oldPassword, newPassword }),
  }),
  adminOrders: (params = '') => request(`/admin/orders${params}`),
  updateStatus: (id, status) => request(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  updatePayment: (id, payload) => request(`/admin/orders/${id}/payment`, { method: 'PATCH', body: JSON.stringify(payload) }),
  refundPayment: (id, reason) => request(`/admin/orders/${id}/payment/refund`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  cancelOrder: (id, reason) => request(`/admin/orders/${id}/cancel`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  adminProducts: () => request('/admin/products'),
  adminCategories: () => request('/admin/categories'),
  updateProduct: (id, payload) => request(`/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createProduct: (payload) => request('/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  dashboardStats: () => request('/admin/stats'),
  adminLoans: () => request('/admin/loans'),
  adminSettleLoan: (id) => request(`/admin/loans/${id}/settle`, { method: 'PATCH' }),
  adminUsers: () => request('/admin/users'),
  adminCreateUser: (payload) => request('/admin/users', { method: 'POST', body: JSON.stringify(payload) }),
  adminToggleUser: (id) => request(`/admin/users/${id}/toggle`, { method: 'PATCH' }),
  adminResetPassword: (id, newPassword) => request(`/admin/users/${id}/reset-password`, {
    method: 'PATCH',
    body: JSON.stringify({ newPassword }),
  }),
}