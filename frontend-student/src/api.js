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
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  changePassword: (oldPassword, newPassword) => request('/auth/change-password', {
    method: 'PATCH',
    body: JSON.stringify({ oldPassword, newPassword }),
  }),
  menu: () => request('/menu'),
  myOrders: () => request('/orders/mine'),
  createOrder: (payload) => request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  convertToLoan: (orderId, note) => request(`/orders/${orderId}/convert-to-loan`, {
    method: 'PATCH',
    body: JSON.stringify({ note }),
  }),
  myLoans: () => request('/loans/mine'),
}