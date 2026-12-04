/**
 * 支付回调 HMAC-SHA256 验签
 * 真实业务场景: 第三方支付回调需要验签防止伪造
 */
const crypto = require('crypto');

const PAYMENT_SECRET = process.env.PAYMENT_SECRET || 'shophub-pay-secret-2024';

function sign(params, secret = PAYMENT_SECRET) {
  const keys = Object.keys(params).filter(k => k !== 'sign').sort();
  const canonical = keys.map(k => `${k}=${params[k]}`).join('&');
  return crypto.createHmac('sha256', secret).update(canonical).digest('hex');
}

function verify(params, secret = PAYMENT_SECRET) {
  const received = params.sign;
  if (!received) return false;
  const expected = sign(params, secret);
  const a = Buffer.from(received, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { sign, verify };
