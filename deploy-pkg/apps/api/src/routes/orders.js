const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');
const { ok, fail, parsePage } = require('../utils/response');

const router = express.Router();
router.use(auth);

function genOrderNo() {
  return 'SO' + Date.now() + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
}

// 创建订单
router.post('/', (req, res) => {
  const { items, receiverName, receiverPhone, receiverAddress, remark } = req.body || {};
  if (!items || !items.length) return fail(res, 400, '订单商品不能为空');

  let total = 0;
  const rows = [];
  for (const it of items) {
    const p = db.prepare('SELECT * FROM products WHERE id = ?').get(it.productId);
    if (!p) return fail(res, 404, '商品不存在');
    if (p.stock < it.quantity) return fail(res, 400, `「${p.name}」库存不足`);
    total += p.price * it.quantity;
    rows.push({ product: p, quantity: it.quantity });
  }

  const orderNo = genOrderNo();
  const insertOrder = db.prepare(`INSERT INTO orders
    (order_no, user_id, status, total_amount, pay_amount, receiver_name, receiver_phone, receiver_address, remark)
    VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?)`);
  const info = insertOrder.run(orderNo, req.user.uid, total, total, receiverName, receiverPhone, receiverAddress, remark);

  const insertItem = db.prepare(`INSERT INTO order_items
    (order_id, product_id, product_name, product_cover, price, quantity) VALUES (?, ?, ?, ?, ?, ?)`);
  for (const r of rows) {
    insertItem.run(info.lastInsertRowid, r.product.id, r.product.name, r.product.cover, r.product.price, r.quantity);
    db.prepare('UPDATE products SET stock = stock - ?, sales = sales + ? WHERE id = ?').run(r.quantity, r.quantity, r.product.id);
  }
  db.prepare('DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE user_id = ?)').run(req.user.uid);

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid);
  ok(res, { order });
});

// 订单列表
router.get('/', (req, res) => {
  const { page, limit, offset } = parsePage(req.query);
  const { status } = req.query;
  const conds = ['user_id = ?'];
  const params = [req.user.uid];
  if (status) { conds.push('status = ?'); params.push(status); }
  const where = conds.join(' AND ');
  const total = db.prepare(`SELECT COUNT(*) AS c FROM orders WHERE ${where}`).get(...params).c;
  const list = db.prepare(`SELECT * FROM orders WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
  ok(res, { list, pagination: { page, limit, total } });
});

// 订单详情
router.get('/:id', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.uid);
  if (!order) return fail(res, 404, '订单不存在');
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  ok(res, { order, items });
});

// 取消订单
router.post('/:id/cancel', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.uid);
  if (!order) return fail(res, 404, '订单不存在');
  if (order.status !== 'pending') return fail(res, 400, '当前状态不可取消');
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run('cancelled', order.id);
  ok(res, { order: db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id) });
});

module.exports = router;
