import React, { Suspense, lazy } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Products = lazy(() => import('./pages/Products'));
const Orders = lazy(() => import('./pages/Orders'));
const Users = lazy(() => import('./pages/Users'));
const AuditLogs = lazy(() => import('./pages/AuditLogs'));
const Login = lazy(() => import('./pages/Login'));

const menu = [
  { to: '/', label: '仪表盘', end: true },
  { to: '/products', label: '商品管理' },
  { to: '/orders', label: '订单管理' },
  { to: '/users', label: '用户管理' },
  { to: '/audit-logs', label: '审计日志' },
];

function AdminLayout() {
  const navigate = useNavigate();
  const token = localStorage.getItem('shophub_admin_token');

  function logout() {
    localStorage.removeItem('shophub_admin_token');
    navigate('/login');
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">ShopHub<br /><small>管理后台</small></div>
        <nav>
          {menu.map(m => (
            <NavLink key={m.to} to={m.to} end={m.end} className={({ isActive }) => isActive ? 'active' : ''}>
              {m.label}
            </NavLink>
          ))}
        </nav>
        <button className="logout" onClick={logout}>退出登录</button>
      </aside>
      <main className="content">
        <Suspense fallback={<div className="loading">加载中...</div>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/users" element={<Users />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

export default function App() {
  const token = localStorage.getItem('shophub_admin_token');
  if (!token) {
    return (
      <Suspense fallback={<div className="loading">加载中...</div>}>
        <Login />
      </Suspense>
    );
  }
  return <AdminLayout />;
}
