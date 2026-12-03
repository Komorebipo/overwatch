/* 资讯接口 */
'use strict';

const express = require('express');
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

function newsRow(row) {
  return {
    id: row.id,
    date: row.date,
    cat: row.cat,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    cover: row.cover || ''
  };
}

router.get('/', function (req, res) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(200, Math.max(1, parseInt(req.query.pageSize, 10) || 50));
  const total = db.prepare('SELECT COUNT(*) AS n FROM news').get().n;
  const rows = db.prepare('SELECT * FROM news ORDER BY date DESC, id DESC LIMIT ? OFFSET ?')
    .all(pageSize, (page - 1) * pageSize);
  res.json({ items: rows.map(newsRow), total, page, pageSize });
});

router.get('/:id', function (req, res) {
  const row = db.prepare('SELECT * FROM news WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: '资讯不存在' });
  res.json(newsRow(row));
});

function normalizeNews(body) {
  return {
    date: String(body.date || new Date().toISOString().slice(0, 10)).trim(),
    cat: String(body.cat || '资讯').trim(),
    title: String(body.title || '').trim(),
    excerpt: String(body.excerpt || '').trim(),
    body: String(body.body || '').trim(),
    cover: String(body.cover || '').trim()
  };
}

router.post('/', requireAdmin, function (req, res) {
  const n = normalizeNews(req.body || {});
  if (!n.title) return res.status(400).json({ error: '标题不能为空' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date)) return res.status(400).json({ error: '日期格式应为 YYYY-MM-DD' });

  const info = db.prepare('INSERT INTO news (date, cat, title, excerpt, body, cover) VALUES (?, ?, ?, ?, ?, ?)')
    .run(n.date, n.cat, n.title, n.excerpt, n.body, n.cover);
  res.status(201).json(newsRow(db.prepare('SELECT * FROM news WHERE id = ?').get(info.lastInsertRowid)));
});

router.put('/:id', requireAdmin, function (req, res) {
  const id = Number(req.params.id);
  if (!db.prepare('SELECT id FROM news WHERE id = ?').get(id)) {
    return res.status(404).json({ error: '资讯不存在' });
  }
  const n = normalizeNews(req.body || {});
  if (!n.title) return res.status(400).json({ error: '标题不能为空' });

  db.prepare('UPDATE news SET date = ?, cat = ?, title = ?, excerpt = ?, body = ?, cover = ? WHERE id = ?')
    .run(n.date, n.cat, n.title, n.excerpt, n.body, n.cover, id);
  res.json(newsRow(db.prepare('SELECT * FROM news WHERE id = ?').get(id)));
});

router.delete('/:id', requireAdmin, function (req, res) {
  const id = Number(req.params.id);
  if (!db.prepare('SELECT id FROM news WHERE id = ?').get(id)) {
    return res.status(404).json({ error: '资讯不存在' });
  }
  db.prepare('DELETE FROM news WHERE id = ?').run(id);
  res.json({ ok: true });
});

module.exports = router;
