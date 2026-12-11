async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'सेवा से संपर्क नहीं हो पाया।');
  return payload;
}

export const api = {
  getCurrentUser: () => request('/auth/me'),
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getShops: () => request('/shops'),
  getShop: (slug) => request(`/public/shops/${encodeURIComponent(slug)}`),
  createShop: (shop) => request('/shops', { method: 'POST', body: JSON.stringify(shop) }),
  updateShop: (slug, shop) => request(`/shops/${encodeURIComponent(slug)}`, { method: 'PUT', body: JSON.stringify(shop) }),
  deleteShop: (slug) => request(`/shops/${encodeURIComponent(slug)}`, { method: 'DELETE' }),
  createDrafts: (answers) => request('/reviews/generate', {
    method: 'POST',
    body: JSON.stringify(answers)
  }),
  logReviewCopied: (slug) => request('/reviews/copied', {
    method: 'POST',
    body: JSON.stringify({ slug })
  })
};
