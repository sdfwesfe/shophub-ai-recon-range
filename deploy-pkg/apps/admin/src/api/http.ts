import axios from 'axios';

const http = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
  headers: { 'X-Client': 'shophub-admin' },
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('shophub_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('shophub_admin_token');
      window.location.href = '/admin/';
    }
    return Promise.reject(error.response?.data || { code: -1, message: error.message });
  }
);

export default http;
