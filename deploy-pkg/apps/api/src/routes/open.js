const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const { auth } = require('../middleware/auth');
const { ok, fail } = require('../utils/response');
const { sign } = require('../utils/sign');

const router = express.Router();

function genAppId() {
  return 'app_' + crypto.randomBytes(8).toString('hex');
}
function genSecret() {
  return crypto.randomBytes(24).toString('hex');
}

// 创建应用
router.post('/apps', auth, (req, res) => {
  const { appName } = req.body || {};
  if (!appName) return fail(res, 400, '应用名称不能为空');
  const appId = genAppId();
  const appSecret = genSecret();
  const info = db.prepare('INSERT INTO open_apps (user_id, app_name, app_id, app_secret) VALUES (?, ?, ?, ?)')
    .run(req.user.uid, appName, appId, appSecret);
  const app = db.prepare('SELECT id, app_name, app_id, app_secret, status, created_at FROM open_apps WHERE id = ?').get(info.lastInsertRowid);
  ok(res, { app });
});

// 应用列表
router.get('/apps', auth, (req, res) => {
  const list = db.prepare('SELECT id, app_name, app_id, status, created_at FROM open_apps WHERE user_id = ? ORDER BY id DESC').all(req.user.uid);
  ok(res, { list });
});

// 应用详情
router.get('/apps/:id', auth, (req, res) => {
  const app = db.prepare('SELECT * FROM open_apps WHERE id = ? AND user_id = ?').get(req.params.id, req.user.uid);
  if (!app) return fail(res, 404, '应用不存在');
  ok(res, { app });
});

// 重置密钥
router.post('/apps/:id/reset-secret', auth, (req, res) => {
  const app = db.prepare('SELECT * FROM open_apps WHERE id = ? AND user_id = ?').get(req.params.id, req.user.uid);
  if (!app) return fail(res, 404, '应用不存在');
  const secret = genSecret();
  db.prepare('UPDATE open_apps SET app_secret = ? WHERE id = ?').run(secret, app.id);
  ok(res, { appSecret: secret });
});

// 删除应用
router.delete('/apps/:id', auth, (req, res) => {
  db.prepare('DELETE FROM open_apps WHERE id = ? AND user_id = ?').run(req.params.id, req.user.uid);
  ok(res, { removed: true });
});

// 调用统计
router.get('/stats', auth, (req, res) => {
  const appCount = db.prepare('SELECT COUNT(*) AS c FROM open_apps WHERE user_id = ?').get(req.user.uid).c;
  const totalCalls = db.prepare('SELECT COUNT(*) AS c FROM open_api_logs').get().c;
  const recentCalls = db.prepare('SELECT * FROM open_api_logs ORDER BY created_at DESC LIMIT 20').all();
  ok(res, { appCount, totalCalls, recentCalls });
});

// 开放 API: 商品目录 (HMAC 签名验证, 无需 JWT)
router.get('/catalog', (req, res) => {
  const started = Date.now();
  const { appId, timestamp, nonce, sign: reqSign } = req.query;
  const app = db.prepare('SELECT * FROM open_apps WHERE app_id = ? AND status = ?').get(appId, 'active');
  if (!app) return fail(res, 401, '无效的 appId', 401);

  // 防重放: 时间戳 5 分钟内有效
  const ts = parseInt(timestamp, 10);
  if (!ts || Math.abs(Date.now() - ts) > 5 * 60 * 1000) return fail(res, 401, 'timestamp 已过期', 401);

  // 验签: 参与签名的参数排序后拼接 appSecret 做 HMAC
  const signParams = { appId, timestamp, nonce };
  const expected = sign(signParams, app.app_secret);
  if (reqSign !== expected) {
    db.prepare('INSERT INTO open_api_logs (app_id, api_path, status_code, latency_ms) VALUES (?, ?, ?, ?)')
      .run(appId, '/open/catalog', 401, Date.now() - started);
    return fail(res, 401, '签名验证失败', 401);
  }

  const { page = '1', size = '20' } = req.query;
  const limit = Math.min(100, parseInt(size, 10) || 20);
  const offset = (Math.max(1, parseInt(page, 10) || 1) - 1) * limit;
  const total = db.prepare("SELECT COUNT(*) AS c FROM products WHERE status = 'on_sale'").get().c;
  const list = db.prepare("SELECT id, name, slug, price, original_price, stock, cover, sales FROM products WHERE status = 'on_sale' ORDER BY sales DESC LIMIT ? OFFSET ?").all(limit, offset);

  db.prepare('INSERT INTO open_api_logs (app_id, api_path, status_code, latency_ms) VALUES (?, ?, ?, ?)')
    .run(appId, '/open/catalog', 200, Date.now() - started);
  ok(res, { list, pagination: { page: +page, size: +size, total } });
});

module.exports = router;
