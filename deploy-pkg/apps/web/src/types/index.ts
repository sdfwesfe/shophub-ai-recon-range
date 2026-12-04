export interface User {
  id: number;
  username: string;
  email: string;
  nickname?: string;
  avatar?: string;
  role: string;
}

export interface Product {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  original_price?: number;
  stock: number;
  cover: string;
  sales: number;
  status: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
}

export interface CartItem {
  id: number;
  quantity: number;
  product_id: number;
  name: string;
  price: number;
  cover: string;
  stock: number;
}

export interface Order {
  id: number;
  order_no: string;
  status: string;
  total_amount: number;
  pay_amount: number;
  receiver_name?: string;
  receiver_phone?: string;
  receiver_address?: string;
  created_at: string;
}

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}
