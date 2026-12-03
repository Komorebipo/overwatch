/* 英雄接口：列表 / 详情 / 管理端增删改 */
'use strict';

const express = require('express');
const { db, heroRowToJson } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
const ROLE_ORDER_SQL = "CASE role WHEN 'tank' THEN 0 WHEN 'damage' THEN 1 WHEN 'support' THEN 2 ELSE 3 END";

router.get('/', function (req, res) {
  const q = String(req.query.q || '').trim();
  const role = String(req.query.role || '').trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(500, Math.max(1, parseInt(req.query.pageSize, 10) || 60));

  const where = [];
  const params = [];
  if (role && role !== 'all') {
    where.push('role = ?');
    params.push(role);
  }
  if (q) {
    where.push('(name LIKE ? OR en LIKE ? OR id LIKE ? OR origin LIKE ?)');
    const like = '%' + q + '%';
    params.push(like, like, like, like);
  }
  const clause = where.length ? ' WHERE ' + where.join(' AND ') : '';

  const total = db.prepare('SELECT COUNT(*) AS n FROM heroes' + clause).get(...params).n;
  const rows = db.prepare(
    'SELECT * FROM heroes' + clause + ' ORDER BY ' + ROLE_ORDER_SQL + ', name ASC LIMIT ? OFFSET ?'
  ).all(...params, pageSize, (page - 1) * pageSize);

  res.json({ items: rows.map(heroRowToJson), total, page, pageSize });
});

router.get('/:id', function (req, res) {
  const row = db.prepare('SELECT * FROM heroes WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: '英雄不存在' });
  res.json(heroRowToJson(row));
});

function normalizeHero(body) {
  const id = String(body.id || '').trim().toLowerCase();
  const name = String(body.name || '').trim();
  const role = String(body.role || '').trim();
  const difficulty = Math.min(3, Math.max(1, parseInt(body.difficulty, 10) || 1));
  const skills = Array.isArray(body.skills) ? body.skills : [];
  const palette = Array.isArray(body.palette) && body.palette.length >= 2
    ? body.palette.slice(0, 2)
    : ['#3d6fb8', '#f99e1a'];

  return {
    id, name, role, difficulty,
    en: String(body.en || '').trim(),
    origin: String(body.origin || '').trim(),
    tagline: String(body.tagline || '').trim(),
    bio: String(body.bio || '').trim(),
    story: String(body.story || '').trim(),
    voice: String(body.voice || '').trim(),
    palette: JSON.stringify(palette),
    skills: JSON.stringify(skills),
    art: String(body.art || '').trim()
  };
}

function validateHero(hero, isCreate) {
  if (isCreate && !/^[a-z0-9-]{2,60}$/.test(hero.id)) {
    return '英雄 ID 需为 2-60 位小写字母、数字或短横线';
  }
  if (!hero.name) return '英雄名称不能为空';
  if (['tank', 'damage', 'support'].indexOf(hero.role) === -1) return '职责必须为 tank / damage / support';
  return null;
}

router.post('/', requireAdmin, function (req, res) {
  const hero = normalizeHero(req.body || {});
  const err = validateHero(hero, true);
  if (err) return res.status(400).json({ error: err });
  if (db.prepare('SELECT id FROM heroes WHERE id = ?').get(hero.id)) {
    return res.status(409).json({ error: '该英雄 ID 已存在' });
  }
  db.prepare(`
    INSERT INTO heroes (id, name, en, role, origin, difficulty, tagline, bio, story, voice, palette, skills, art)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(hero.id, hero.name, hero.en, hero.role, hero.origin, hero.difficulty, hero.tagline,
    hero.bio, hero.story, hero.voice, hero.palette, hero.skills, hero.art);
  const row = db.prepare('SELECT * FROM heroes WHERE id = ?').get(hero.id);
  res.status(201).json(heroRowToJson(row));
});

router.put('/:id', requireAdmin, function (req, res) {
  const existing = db.prepare('SELECT * FROM heroes WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: '英雄不存在' });

  const hero = normalizeHero(Object.assign({ id: req.params.id }, req.body || {}));
  const err = validateHero(hero, false);
  if (err) return res.status(400).json({ error: err });

  db.prepare(`
    UPDATE heroes SET name = ?, en = ?, role = ?, origin = ?, difficulty = ?, tagline = ?,
      bio = ?, story = ?, voice = ?, palette = ?, skills = ?, art = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(hero.name, hero.en, hero.role, hero.origin, hero.difficulty, hero.tagline,
    hero.bio, hero.story, hero.voice, hero.palette, hero.skills, hero.art, req.params.id);

  const row = db.prepare('SELECT * FROM heroes WHERE id = ?').get(req.params.id);
  res.json(heroRowToJson(row));
});

router.delete('/:id', requireAdmin, function (req, res) {
  const existing = db.prepare('SELECT id FROM heroes WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: '英雄不存在' });

  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM favorites WHERE hero_id = ?').run(req.params.id);
    db.prepare('DELETE FROM comments WHERE hero_id = ?').run(req.params.id);
    db.prepare('DELETE FROM heroes WHERE id = ?').run(req.params.id);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  res.json({ ok: true });
});

module.exports = router;
