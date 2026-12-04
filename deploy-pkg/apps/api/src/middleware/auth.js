/** JWT 鉴权中间件 */
const jwt = require('jsonwebtoken');
const { fail } = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || 'shophub-jwt-secret-2024';

function signToken(payload, expiresIn = '2h') {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return fail(res, 401, '未登录或凭证缺失', 401);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return fail(res, 401, '登录已过期，请重新登录', 401);
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return fail(res, 403, '无权限访问', 403);
  next();
}

module.exports = { signToken, auth, adminOnly, JWT_SECRET };
