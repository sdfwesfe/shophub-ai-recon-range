import http from './http';

export const adminApi = {
  login: (username: string, password: string) => http.post('/auth/login', { username, password }),
  stats: () => http.get('/admin/stats'),
  listProducts: (params?: Record<string, any>) => http.get('/products', { params }),
  createProduct: (data: Record<string, any>) => http.post('/admin/products', data),
  updateProduct: (id: number, data: Record<string, any>) => http.put(`/admin/products/${id}`, data),
  listOrders: (params?: Record<string, any>) => http.get('/admin/orders', { params }),
  updateOrderStatus: (id: number, status: string) => http.put(`/admin/orders/${id}/status`, { status }),
  listUsers: (params?: Record<string, any>) => http.get('/admin/users', { params }),
  updateUser: (id: number, data: Record<string, any>) => http.put(`/admin/users/${id}`, data),
  listAuditLogs: (params?: Record<string, any>) => http.get('/admin/audit-logs', { params }),
};
