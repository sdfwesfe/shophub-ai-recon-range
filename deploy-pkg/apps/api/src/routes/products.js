const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');
const { ok, fail, parsePage } = require('../utils/response');

const router = express.Router();

// 商品列表 (分页/筛选/排序/关键词)
router.get('/products', (req, res) => {
  const { page, limit, offset } = parsePage(req.query);
  const { category, keyword, sort = 'created_at', order = 'desc', minPrice, maxPrice } = req.query;

  const conds = ['status = ?'];
  const params = ['on_sale'];
  if (category) { conds.push('category_id = ?'); params.push(category); }
  if (keyword) { conds.push('(name LIKE ? OR description LIKE ?)'); params.push(`%${keyword}%`, `%${keyword}%`); }
  if (minPrice) { conds.push('price >= ?'); params.push(minPrice); }
  if (maxPrice) { conds.push('price <= ?'); params.push(maxPrice); }

  const orderCol = ['price', 'sales', 'created_at', 'id'].includes(sort) ? sort : 'created_at';
  const orderDir = order === 'asc' ? 'ASC' : 'DESC';

  const where = conds.join(' AND ');
  const total = db.prepare(`SELECT COUNT(*) AS c FROM products WHERE ${where}`).get(...params).c;
  const list = db.prepare(`SELECT * FROM products WHERE ${where} ORDER BY ${orderCol} ${orderDir} LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);
  ok(res, { list, pagination: { page, limit, total } });
});

// 商品详情
router.get('/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return fail(res, 404, '商品不存在');
  const reviews = db.prepare('SELECT r.*, u.nickname, u.avatar FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.product_id = ? ORDER BY r.created_at DESC LIMIT 10').all(product.id);
  ok(res, { product, reviews });
});

// 商品评价列表
router.get('/products/:id/reviews', (req, res) => {
  const { page, limit, offset } = parsePage(req.query, { limit: 10 });
  const total = db.prepare('SELECT COUNT(*) AS c FROM reviews WHERE product_id = ?').get(req.params.id).c;
  const list = db.prepare('SELECT r.*, u.nickname FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.product_id = ? ORDER BY r.created_at DESC LIMIT ? OFFSET ?')
    .all(req.params.id, limit, offset);
  ok(res, { list, pagination: { page, limit, total } });
});

// 发表评价
router.post('/products/:id/reviews', auth, (req, res) => {
  const { rating = 5, content } = req.body || {};
  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
  if (!product) return fail(res, 404, '商品不存在');
  const info = db.prepare('INSERT INTO reviews (product_id, user_id, rating, content) VALUES (?, ?, ?, ?)')
    .run(req.params.id, req.user.uid, rating, content);
  ok(res, { review: db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid) });
});

// 分类列表
router.get('/categories', (req, res) => {
  const list = db.prepare('SELECT * FROM categories ORDER BY sort ASC').all();
  ok(res, { list });
});

// 分类下的商品
router.get('/categories/:id/products', (req, res) => {
  const { page, limit, offset } = parsePage(req.query);
  const total = db.prepare('SELECT COUNT(*) AS c FROM products WHERE category_id = ? AND status = ?').get(req.params.id, 'on_sale').c;
  const list = db.prepare('SELECT * FROM products WHERE category_id = ? AND status = ? ORDER BY sales DESC LIMIT ? OFFSET ?')
    .all(req.params.id, 'on_sale', limit, offset);
  ok(res, { list, pagination: { page, limit, total } });
});

// 搜索
router.get('/search', (req, res) => {
  const { q, type = 'product', page = '1', size = '20' } = req.query;
  const { limit, offset } = parsePage({ page, limit: size });
  const kw = `%${q || ''}%`;
  const products = db.prepare('SELECT * FROM products WHERE name LIKE ? OR description LIKE ? LIMIT ? OFFSET ?')
    .all(kw, kw, limit, offset);
  ok(res, { list: products, type, page: +page, size: +size });
});

module.exports = router;
