/* 地图接口 */
'use strict';

const express = require('express');
const { db, mapRowToJson } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
const TYPE_ORDER_SQL = "CASE type WHEN 'escort' THEN 0 WHEN 'hybrid' THEN 1 WHEN 'control' THEN 2 WHEN 'push' THEN 3 WHEN 'flashpoint' THEN 4 WHEN 'clash' THEN 5 WHEN 'assault' THEN 6 ELSE 7 END";
const TYPES = ['escort', 'hybrid', 'control', 'push', 'flashpoint', 'clash', 'assault'];

router.get('/', function (req, res) {
  const type = String(req.query.type || '').trim();
  const q = String(req.query.q || '').trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(500, Math.max(1, parseInt(req.query.pageSize, 10) || 100));

  const where = [];
  const params = [];
  if (type && type !== 'all') {
    where.push('type = ?');
    params.push(type);
  }
  if (q) {
    where.push('(name LIKE ? OR en LIKE ? OR location LIKE ?)');
    const like = '%' + q + '%';
    params.push(like, like, like);
  }
  const clause = where.length ? ' WHERE ' + where.join(' AND ') : '';

  const total = db.prepare('SELECT COUNT(*) AS n FROM maps' + clause).get(...params).n;
  const rows = db.prepare(
    'SELECT * FROM maps' + clause + ' ORDER BY ' + TYPE_ORDER_SQL + ', name ASC LIMIT ? OFFSET ?'
  ).all(...params, pageSize, (page - 1) * pageSize);

  res.json({ items: rows.map(mapRowToJson), total, page, pageSize });
});

router.get('/:id', function (req, res) {
  const row = db.prepare('SELECT * FROM maps WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: '地图不存在' });
  res.json(mapRowToJson(row));
});

function normalizeMap(body) {
  return {
    id: String(body.id || '').trim().toLowerCase(),
    name: String(body.name || '').trim(),
    en: String(body.en || '').trim(),
    type: String(body.type || '').trim(),
    location: String(body.location || '').trim(),
    desc: String(body.desc || '').trim(),
    tips: JSON.stringify(Array.isArray(body.tips) ? body.tips : []),
    art: String(body.art || '').trim()
  };
}

function validateMap(map, isCreate) {
  if (isCreate && !/^[a-z0-9-]{2,60}$/.test(map.id)) {
    return '地图 ID 需为 2-60 位小写字母、数字或短横线';
  }
  if (!map.name) return '地图名称不能为空';
  if (TYPES.indexOf(map.type) === -1) return '地图类型不合法';
  return null;
}

router.post('/', requireAdmin, function (req, res) {
  const map = normalizeMap(req.body || {});
  const err = validateMap(map, true);
  if (err) return res.status(400).json({ error: err });
  if (db.prepare('SELECT id FROM maps WHERE id = ?').get(map.id)) {
    return res.status(409).json({ error: '该地图 ID 已存在' });
  }
  db.prepare('INSERT INTO maps (id, name, en, type, location, desc, tips, art) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(map.id, map.name, map.en, map.type, map.location, map.desc, map.tips, map.art);
  res.status(201).json(mapRowToJson(db.prepare('SELECT * FROM maps WHERE id = ?').get(map.id)));
});

router.put('/:id', requireAdmin, function (req, res) {
  const existing = db.prepare('SELECT * FROM maps WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: '地图不存在' });

  const map = normalizeMap(Object.assign({ id: req.params.id }, req.body || {}));
  const err = validateMap(map, false);
  if (err) return res.status(400).json({ error: err });

  db.prepare(`
    UPDATE maps SET name = ?, en = ?, type = ?, location = ?, desc = ?, tips = ?, art = ?,
      updated_at = datetime('now') WHERE id = ?
  `).run(map.name, map.en, map.type, map.location, map.desc, map.tips, map.art, req.params.id);
  res.json(mapRowToJson(db.prepare('SELECT * FROM maps WHERE id = ?').get(req.params.id)));
});

router.delete('/:id', requireAdmin, function (req, res) {
  const existing = db.prepare('SELECT id FROM maps WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: '地图不存在' });
  db.prepare('DELETE FROM maps WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
