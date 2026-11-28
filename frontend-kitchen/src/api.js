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
  kitchenOrders: () => request('/kitchen/orders'),
  updateKitchenStatus: (id, status) => request(`/kitchen/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  kitchenLoans: () => request('/kitchen/loans'),
  settleLoan: (id, amount) => request(`/kitchen/loans/${id}/settle`, {
    method: 'PATCH',
    body: JSON.stringify(amount ? { amount } : {}),
  }),
}