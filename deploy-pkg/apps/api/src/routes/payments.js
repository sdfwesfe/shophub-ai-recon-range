const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');
const { ok, fail } = require('../utils/response');
const { verify } = require('../utils/sign');

const router = express.Router();

// 创建支付
router.post('/', auth, (req, res) => {
  const { orderId, channel = 'alipay', notifyUrl } = req.body || {};
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, req.user.uid);
  if (!order) return fail(res, 404, '订单不存在');
  if (order.status === 'paid') return fail(res, 400, '订单已支付');

  const paymentNo = 'PAY' + Date.now() + Math.floor(Math.random() * 1000);
  const info = db.prepare('INSERT INTO payments (payment_no, order_id, amount, channel, notify_url) VALUES (?, ?, ?, ?, ?)')
    .run(paymentNo, order.id, order.pay_amount, channel, notifyUrl);
  ok(res, { payment: db.prepare('SELECT * FROM payments WHERE id = ?').get(info.lastInsertRowid) });
});

// 支付回调 (第三方异步通知, HMAC-SHA256 验签)
router.post('/notify', (req, res) => {
  const { paymentNo, transactionId, orderId, amount, status, sign } = req.body || {};
  if (!verify({ paymentNo, transactionId, orderId, amount, status, sign })) {
    return fail(res, 401, '验签失败', 401);
  }
  const payment = db.prepare('SELECT * FROM payments WHERE payment_no = ?').get(paymentNo);
  if (!payment) return fail(res, 404, '支付单不存在');
  if (status === 'success') {
    db.prepare('UPDATE payments SET status = ?, transaction_id = ?, paid_at = datetime("now") WHERE id = ?')
      .run('success', transactionId, payment.id);
    db.prepare('UPDATE orders SET status = ?, paid_at = datetime("now") WHERE id = ?').run('paid', payment.order_id);
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(payment.order_id);
    db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)')
      .run(order.user_id, '支付成功', `订单 ${order.order_no} 已支付成功`, 'payment');
  }
  res.json({ code: 0, message: 'success' });
});

// 查询支付状态
router.get('/:orderId', auth, (req, res) => {
  const payment = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC').get(req.params.orderId);
  if (!payment) return fail(res, 404, '支付单不存在');
  ok(res, { payment });
});

module.exports = router;
