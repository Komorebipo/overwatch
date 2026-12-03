/* 收藏接口（需登录，数据持久化到 SQLite） */
'use strict';

const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, function (req, res) {
  const rows = db.prepare(
    'SELECT hero_id, created_at FROM favorites WHERE user_id = ? ORDER BY created_at DESC'
  ).all(req.user.id);
  res.json({
    items: rows.map(function (r) { return { heroId: r.hero_id, createdAt: r.created_at }; })
  });
});

router.post('/', requireAuth, function (req, res) {
  const heroId = String((req.body && req.body.heroId) || '').trim();
  if (!heroId) return res.status(400).json({ error: '缺少 heroId' });
  if (!db.prepare('SELECT id FROM heroes WHERE id = ?').get(heroId)) {
    return res.status(404).json({ error: '英雄不存在' });
  }
  db.prepare('INSERT OR IGNORE INTO favorites (user_id, hero_id) VALUES (?, ?)')
    .run(req.user.id, heroId);
  res.status(201).json({ ok: true, heroId: heroId });
});

router.delete('/:heroId', requireAuth, function (req, res) {
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND hero_id = ?')
    .run(req.user.id, req.params.heroId);
  res.json({ ok: true });
});

module.exports = router;
