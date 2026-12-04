const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const db = require('../db');
const { auth } = require('../middleware/auth');
const { ok } = require('../utils/response');

const router = express.Router();

// 文件上传
const upload = multer({ dest: '/tmp/shophub-uploads/' });
router.post('/upload', auth, upload.single('file'), (req, res) => {
  const fileId = crypto.randomUUID();
  ok(res, { fileId, originalName: req.file?.originalname, size: req.file?.size, url: `/api/v1/files/${fileId}` });
});

// 通知列表
router.get('/notifications', auth, (req, res) => {
  const { unread } = req.query;
  const conds = ['user_id = ?'];
  const params = [req.user.uid];
  if (unread === 'true') { conds.push('read = 0'); }
  const list = db.prepare(`SELECT * FROM notifications WHERE ${conds.join(' AND ')} ORDER BY created_at DESC LIMIT 50`).all(...params);
  ok(res, { list });
});

// 标记已读
router.put('/notifications/:id/read', auth, (req, res) => {
  db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.uid);
  ok(res, { read: true });
});

// 健康检查
router.get('/health', (req, res) => {
  ok(res, { status: 'UP', uptime: process.uptime(), version: '1.0.0' });
});

module.exports = router;
