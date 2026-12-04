/** 统一响应格式 */
function ok(res, data = null, message = 'success') {
  return res.json({ code: 0, message, data });
}

function fail(res, code, message, httpStatus = 200) {
  return res.status(httpStatus).json({ code, message });
}

/** 分页参数解析 */
function parsePage(query, defaults = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || defaults.page || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || defaults.limit || 20));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

module.exports = { ok, fail, parsePage };
