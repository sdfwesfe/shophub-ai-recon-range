const express = require('express');
const db = require('../db');
const { auth, adminOnly } = require('../middleware/auth');
const { ok, fail, parsePage } = require('../utils/response');

const router = express.Router();
router.use(auth, adminOnly);

// 仪表盘统计
router.get('/stats', (req, res) => {
  const users = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  const orders = db.prepare('SELECT COUNT(*) AS c FROM orders').get().c;
  const revenue = db.prepare("SELECT COALESCE(SUM(pay_amount),0) AS s FROM orders WHERE status = 'paid'").get().s;
  const todayOrders = db.prepare("SELECT COUNT(*) AS c FROM orders WHERE date(created_at) = date('now')").get().c;
  const products = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
  ok(res, { users, orders, revenue, todayOrders, products });
});

// 用户管理
router.get('/users', (req, res) => {
  const { page, limit, offset } = parsePage(req.query, { limit: 50 });
  const { keyword, role } = req.query;
  const conds = ['1=1'];
  const params = [];
  if (keyword) { conds.push('(username LIKE ? OR email LIKE ? OR nickname LIKE ?)'); params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`); }
  if (role) { conds.push('role = ?'); params.push(role); }
  const where = conds.join(' AND ');
  const total = db.prepare(`SELECT COUNT(*) AS c FROM users WHERE ${where}`).get(...params).c;
  const list = db.prepare(`SELECT id, username, email, nickname, role, status, created_at FROM users WHERE ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);
  ok(res, { list, pagination: { page, limit, total } });
});

// 更新用户状态
router.put('/users/:id', (req, res) => {
  const { status, role } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return fail(res, 404, '用户不存在');
  db.prepare('UPDATE users SET status = COALESCE(?, status), role = COALESCE(?, role) WHERE id = ?')
    .run(status, role, req.params.id);
  ok(res, { user: db.prepare('SELECT id, username, email, nickname, role, status FROM users WHERE id = ?').get(req.params.id) });
});

// 订单管理
router.get('/orders', (req, res) => {
  const { page, limit, offset } = parsePage(req.query, { limit: 50 });
  const { status } = req.query;
  const conds = ['1=1'];
  const params = [];
  if (status) { conds.push('status = ?'); params.push(status); }
  const where = conds.join(' AND ');
  const total = db.prepare(`SELECT COUNT(*) AS c FROM orders WHERE ${where}`).get(...params).c;
  const list = db.prepare(`SELECT o.*, u.username FROM orders o JOIN users u ON u.id = o.user_id WHERE ${where} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);
  ok(res, { list, pagination: { page, limit, total } });
});

// 更新订单状态
router.put('/orders/:id/status', (req, res) => {
  const { status } = req.body || {};
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return fail(res, 404, '订单不存在');
  const valid = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];
  if (!valid.includes(status)) return fail(res, 400, '状态不合法');
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, order.id);
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)')
    .run(order.user_id, '订单状态更新', `订单 ${order.order_no} 状态变更为 ${status}`, 'order');
  ok(res, { order: db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id) });
});

// 商品管理 (新增)
router.post('/products', (req, res) => {
  const { categoryId, name, slug, description, price, originalPrice, stock, cover } = req.body || {};
  if (!categoryId || !name || !price) return fail(res, 400, '缺少必要字段');
  const info = db.prepare(`INSERT INTO products (category_id, name, slug, description, price, original_price, stock, cover)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(categoryId, name, slug || 'p-' + Date.now(), description, price, originalPrice, stock, cover);
  ok(res, { product: db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid) });
});

// 商品管理 (更新)
router.put('/products/:id', (req, res) => {
  const { name, description, price, stock, status } = req.body || {};
  const p = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!p) return fail(res, 404, '商品不存在');
  db.prepare('UPDATE products SET name = COALESCE(?, name), description = COALESCE(?, description), price = COALESCE(?, price), stock = COALESCE(?, stock), status = COALESCE(?, status) WHERE id = ?')
    .run(name, description, price, stock, status, req.params.id);
  ok(res, { product: db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) });
});

// 审计日志
router.get('/audit-logs', (req, res) => {
  const { page, limit, offset } = parsePage(req.query, { limit: 50 });
  const { action, username } = req.query;
  const conds = ['1=1'];
  const params = [];
  if (action) { conds.push('action = ?'); params.push(action); }
  if (username) { conds.push('username LIKE ?'); params.push(`%${username}%`); }
  const where = conds.join(' AND ');
  const total = db.prepare(`SELECT COUNT(*) AS c FROM audit_logs WHERE ${where}`).get(...params).c;
  const list = db.prepare(`SELECT * FROM audit_logs WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
  ok(res, { list, pagination: { page, limit, total } });
});

module.exports = router;
