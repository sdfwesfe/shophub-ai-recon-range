import http from './http';
import type { Product, Category, CartItem, Order, User } from '../types';

// 认证
export const authApi = {
  login: (username: string, password: string) => http.post('/auth/login', { username, password }),
  register: (data: { username: string; email: string; password: string; nickname?: string }) => http.post('/auth/register', data),
  me: () => http.get('/auth/me'),
  logout: () => http.post('/auth/logout'),
};

// 商品
export const productApi = {
  list: (params: Record<string, any>) => http.get('/products', { params }),
  detail: (id: string) => http.get(`/products/${id}`),
  reviews: (id: string, params?: Record<string, any>) => http.get(`/products/${id}/reviews`, { params }),
  addReview: (id: string, data: { rating: number; content: string }) => http.post(`/products/${id}/reviews`, data),
};

// 分类
export const categoryApi = {
  list: () => http.get('/categories'),
  products: (id: string, params?: Record<string, any>) => http.get(`/categories/${id}/products`, { params }),
};

// 搜索
export const searchApi = {
  search: (params: Record<string, any>) => http.get('/search', { params }),
};

// 购物车
export const cartApi = {
  list: () => http.get('/cart'),
  add: (productId: number, quantity: number) => http.post('/cart/items', { productId, quantity }),
  update: (itemId: number, quantity: number) => http.put(`/cart/items/${itemId}`, { quantity }),
  remove: (itemId: number) => http.delete(`/cart/items/${itemId}`),
};

// 订单
export const orderApi = {
  create: (data: Record<string, any>) => http.post('/orders', data),
  list: (params?: Record<string, any>) => http.get('/orders', { params }),
  detail: (id: string) => http.get(`/orders/${id}`),
  cancel: (id: string) => http.post(`/orders/${id}/cancel`),
};

// 支付
export const paymentApi = {
  create: (data: { orderId: number; channel: string }) => http.post('/payments', data),
  query: (orderId: number) => http.get(`/payments/${orderId}`),
};

// 通知
export const notificationApi = {
  list: (unread?: boolean) => http.get('/notifications', { params: { unread } }),
  read: (id: number) => http.put(`/notifications/${id}/read`),
};

export type { Product, Category, CartItem, Order, User };
