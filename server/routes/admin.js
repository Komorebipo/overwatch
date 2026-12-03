/* 后台管理接口：概览 / 用户 / 评论审核 / 图片上传 */
'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, UPLOAD_DIR); },
  filename: function (req, file, cb) {
    const ext = (path.extname(file.originalname) || '.jpg').toLowerCase();
    cb(null, Date.now() + '-' + Math.random().toString(36).slice(2, 8) + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) {
      return cb(new Error('仅支持 JPG / PNG / WEBP / GIF 图片'));
    }
    cb(null, true);
  }
});

router.get('/stats', requireAdmin, function (req, res) {
  const one = function (sql) { return db.prepare(sql).get().n; };
  res.json({
    heroes: one('SELECT COUNT(*) AS n FROM heroes'),
    maps: one('SELECT COUNT(*) AS n FROM maps'),
    news: one('SELECT COUNT(*) AS n FROM news'),
    users: one("SELECT COUNT(*) AS n FROM users WHERE role = 'user'"),
    favorites: one('SELECT COUNT(*) AS n FROM favorites'),
    comments: one('SELECT COUNT(*) AS n FROM comments'),
    pendingComments: one("SELECT COUNT(*) AS n FROM comments WHERE status = 'pending'")
  });
});

router.get('/users', requireAdmin, function (req, res) {
  const rows = db.prepare(`
    SELECT u.id, u.username, u.role, u.created_at,
      (SELECT COUNT(*) FROM favorites f WHERE f.user_id = u.id) AS favorites,
      (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) AS comments
    FROM users u ORDER BY u.id ASC
  `).all();
  res.json({ items: rows });
});

router.put('/users/:id/role', requireAdmin, function (req, res) {
  const id = Number(req.params.id);
  const role = String((req.body && req.body.role) || '');
  if (['user', 'admin'].indexOf(role) === -1) {
    return res.status(400).json({ error: '角色必须为 user 或 admin' });
  }
  if (id === req.user.id) return res.status(400).json({ error: '不能修改自己的角色' });
  if (!db.prepare('SELECT id FROM users WHERE id = ?').get(id)) {
    return res.status(404).json({ error: '用户不存在' });
  }
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
  res.json({ ok: true });
});

router.delete('/users/:id', requireAdmin, function (req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ error: '不能删除自己的账号' });
  if (!db.prepare('SELECT id FROM users WHERE id = ?').get(id)) {
    return res.status(404).json({ error: '用户不存在' });
  }
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM favorites WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM likes WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM comments WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  res.json({ ok: true });
});

router.get('/comments', requireAdmin, function (req, res) {
  const status = String(req.query.status || '').trim();
  const where = status && status !== 'all' ? ' WHERE c.status = ?' : '';
  const params = where ? [status] : [];
  const rows = db.prepare(`
    SELECT c.id, c.hero_id, c.user_id, c.content, c.status, c.created_at,
      u.username, h.name AS hero_name
    FROM comments c
    JOIN users u ON u.id = c.user_id
    LEFT JOIN heroes h ON h.id = c.hero_id
    ${where}
    ORDER BY CASE c.status WHEN 'pending' THEN 0 ELSE 1 END, c.created_at DESC
  `).all(...params);
  res.json({ items: rows });
});

router.put('/comments/:id/status', requireAdmin, function (req, res) {
  const id = Number(req.params.id);
  const status = String((req.body && req.body.status) || '');
  if (['pending', 'approved', 'rejected'].indexOf(status) === -1) {
    return res.status(400).json({ error: '状态不合法' });
  }
  if (!db.prepare('SELECT id FROM comments WHERE id = ?').get(id)) {
    return res.status(404).json({ error: '评论不存在' });
  }
  db.prepare('UPDATE comments SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});

router.post('/upload', requireAdmin, function (req, res) {
  upload.single('file')(req, res, function (err) {
    if (err) return res.status(400).json({ error: err.message || '上传失败' });
    if (!req.file) return res.status(400).json({ error: '未选择文件' });
    res.status(201).json({ url: '/uploads/' + req.file.filename });
  });
});

module.exports = router;
