
const BASE_URL = 'http://localhost:5000/api'

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (res.status === 204) return null

  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    const message = typeof data === 'string' ? data : data?.title || 'Något gick fel.'
    throw new Error(message)
  }

  return data
}

export const api = {
  
  register: (dto) => request('/auth/register', { method: 'POST', body: dto }),
  login: (dto) => request('/auth/login', { method: 'POST', body: dto }),
  updatePassword: (dto, token) => request('/auth/password', { method: 'PUT', body: dto, token }),

  
  searchAuctions: (search, status) =>
    request(`/auctions?search=${encodeURIComponent(search || '')}&status=${status || 'open'}`),
  getAuction: (id, token) => request(`/auctions/${id}`, { token }),
  myAuctions: (token) => request('/auctions/mine', { token }),
  createAuction: (dto, token) => request('/auctions', { method: 'POST', body: dto, token }),
  updateAuction: (id, dto, token) => request(`/auctions/${id}`, { method: 'PUT', body: dto, token }),

  
  placeBid: (auctionId, dto, token) =>
    request(`/auctions/${auctionId}/bids`, { method: 'POST', body: dto, token }),
  removeBid: (bidId, token) => request(`/bids/${bidId}`, { method: 'DELETE', token }),

  
  deactivateAuction: (id, token) => request(`/admin/auctions/${id}/deactivate`, { method: 'PUT', token }),
  deactivateUser: (id, token) => request(`/admin/users/${id}/deactivate`, { method: 'PUT', token }),
}
