const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');
const { ok, fail } = require('../utils/response');

const router = express.Router();
router.use(auth);

function getCart(userId) {
  let cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(userId);
  if (!cart) {
    const info = db.prepare('INSERT INTO carts (user_id) VALUES (?)').run(userId);
    cart = { id: info.lastInsertRowid, user_id: userId };
  }
  return cart;
}

// 购物车内容
router.get('/', (req, res) => {
  const cart = getCart(req.user.uid);
  const items = db.prepare(`
    SELECT ci.id, ci.quantity, p.id AS product_id, p.name, p.price, p.cover, p.stock
    FROM cart_items ci JOIN products p ON p.id = ci.product_id
    WHERE ci.cart_id = ?`).all(cart.id);
  ok(res, { items });
});

// 添加购物车项
router.post('/items', (req, res) => {
  const { productId, quantity = 1 } = req.body || {};
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!product) return fail(res, 404, '商品不存在');
  const cart = getCart(req.user.uid);
  const exist = db.prepare('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?').get(cart.id, productId);
  if (exist) {
    db.prepare('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?').run(quantity, exist.id);
  } else {
    db.prepare('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)').run(cart.id, productId, quantity);
  }
  ok(res, { added: true });
});

// 更新数量
router.put('/items/:id', (req, res) => {
  const { quantity } = req.body || {};
  if (!quantity || quantity < 1) return fail(res, 400, '数量不合法');
  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, req.params.id);
  ok(res, { updated: true });
});

// 删除项
router.delete('/items/:id', (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE id = ?').run(req.params.id);
  ok(res, { removed: true });
});

module.exports = router;
