const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { signToken, auth } = require('../middleware/auth');
const { ok, fail } = require('../utils/response');

const router = express.Router();

// 登录
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return fail(res, 400, '请输入用户名和密码');
  const user = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(username, username);
  if (!user) return fail(res, 401, '用户名或密码错误', 401);
  if (user.status !== 'active') return fail(res, 403, '账号已被禁用', 403);
  if (!bcrypt.compareSync(password, user.password_hash)) return fail(res, 401, '用户名或密码错误', 401);

  const token = signToken({ uid: user.id, username: user.username, role: user.role });
  const refreshToken = signToken({ uid: user.id, type: 'refresh' }, '7d');
  db.prepare('INSERT INTO audit_logs (user_id, username, action, resource, ip) VALUES (?, ?, ?, ?, ?)')
    .run(user.id, user.username, 'LOGIN', 'auth', req.ip);
  const { password_hash, ...safe } = user;
  ok(res, { token, refreshToken, user: safe });
});

// 注册
router.post('/register', (req, res) => {
  const { username, email, password, nickname } = req.body || {};
  if (!username || !email || !password) return fail(res, 400, '请填写完整注册信息');
  if (db.prepare('SELECT id FROM users WHERE username = ?').get(username)) return fail(res, 409, '用户名已存在');
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) return fail(res, 409, '邮箱已被注册');

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare('INSERT INTO users (username, email, password_hash, nickname) VALUES (?, ?, ?, ?)')
    .run(username, email, hash, nickname || username);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  const token = signToken({ uid: user.id, username: user.username, role: user.role });
  const { password_hash, ...safe } = user;
  ok(res, { token, user: safe });
});

// 刷新令牌
router.post('/refresh', (req, res) => {
  const { refreshToken } = req.body || {};
  if (!refreshToken) return fail(res, 400, '缺少 refreshToken');
  try {
    const jwt = require('jsonwebtoken');
    const payload = jwt.verify(refreshToken, require('../middleware/auth').JWT_SECRET);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.uid);
    if (!user) return fail(res, 401, '用户不存在', 401);
    const token = signToken({ uid: user.id, username: user.username, role: user.role });
    ok(res, { token });
  } catch (e) {
    return fail(res, 401, 'refreshToken 无效', 401);
  }
});

// 登出
router.post('/logout', auth, (req, res) => {
  db.prepare('INSERT INTO audit_logs (user_id, username, action, resource, ip) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.uid, req.user.username, 'LOGOUT', 'auth', req.ip);
  ok(res, { loggedOut: true });
});

// 当前用户
router.get('/me', auth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.uid);
  if (!user) return fail(res, 404, '用户不存在');
  const { password_hash, ...safe } = user;
  ok(res, { user: safe });
});

module.exports = router;
