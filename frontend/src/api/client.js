const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const jsonHeaders = (token) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

export const authApi = {
  async userRegister(payload) {
    const res = await fetch(`${API_BASE_URL}/api/auth/user/register`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async userLogin(payload) {
    const res = await fetch(`${API_BASE_URL}/api/auth/user/login`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async retailerRegister(payload) {
    const res = await fetch(`${API_BASE_URL}/api/auth/retailer/register`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async retailerLogin(payload) {
    const res = await fetch(`${API_BASE_URL}/api/auth/retailer/login`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },
};

export const searchApi = {
  async startSearch(token, payload) {
    const res = await fetch(`${API_BASE_URL}/api/search`, {
      method: 'POST',
      headers: jsonHeaders(token),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async getResults(token, orderId) {
    const res = await fetch(`${API_BASE_URL}/api/search/${orderId}/results`, {
      headers: jsonHeaders(token),
    });
    return res.json();
  },
};

export const googleAuthUrl = `${API_BASE_URL}/api/auth/user/google`;

