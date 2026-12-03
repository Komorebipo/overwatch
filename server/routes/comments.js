/* 评论 / 点赞接口 */
'use strict';

const express = require('express');
const { db } = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

function commentRow(row) {
  return {
    id: row.id,
    heroId: row.hero_id,
    userId: row.user_id,
    username: row.username,
    content: row.content,
    status: row.status,
    createdAt: row.created_at,
    likes: row.likes,
    likedByMe: !!row.likedByMe
  };
}

router.get('/:heroId', optionalAuth, function (req, res) {
  const userId = req.user ? req.user.id : 0;
  const isAdmin = req.user && req.user.role === 'admin' ? 1 : 0;

  const rows = db.prepare(`
    SELECT c.*, u.username,
      (SELECT COUNT(*) FROM likes l WHERE l.comment_id = c.id) AS likes,
      (SELECT COUNT(*) FROM likes l2 WHERE l2.comment_id = c.id AND l2.user_id = ?) AS likedByMe
    FROM comments c
    JOIN users u ON u.id = c.user_id
    WHERE c.hero_id = ? AND (c.status = 'approved' OR c.user_id = ? OR ? = 1)
    ORDER BY c.created_at DESC, c.id DESC
  `).all(userId, req.params.heroId, userId, isAdmin);

  res.json({ items: rows.map(commentRow) });
});

router.post('/', requireAuth, function (req, res) {
  const heroId = String((req.body && req.body.heroId) || '').trim();
  const content = String((req.body && req.body.content) || '').trim();
  if (!heroId) return res.status(400).json({ error: '缺少 heroId' });
  if (!content || content.length > 500) {
    return res.status(400).json({ error: '评论内容需为 1-500 字' });
  }
  if (!db.prepare('SELECT id FROM heroes WHERE id = ?').get(heroId)) {
    return res.status(404).json({ error: '英雄不存在' });
  }

  const info = db.prepare('INSERT INTO comments (hero_id, user_id, content, status) VALUES (?, ?, ?, ?)')
    .run(heroId, req.user.id, content, 'pending');
  const row = db.prepare(`
    SELECT c.*, u.username, 0 AS likes, 0 AS likedByMe
    FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?
  `).get(info.lastInsertRowid);
  res.status(201).json(commentRow(row));
});

router.post('/:id/like', requireAuth, function (req, res) {
  const id = Number(req.params.id);
  if (!db.prepare('SELECT id FROM comments WHERE id = ?').get(id)) {
    return res.status(404).json({ error: '评论不存在' });
  }
  const liked = db.prepare('SELECT id FROM likes WHERE comment_id = ? AND user_id = ?')
    .get(id, req.user.id);
  if (liked) {
    db.prepare('DELETE FROM likes WHERE id = ?').run(liked.id);
  } else {
    db.prepare('INSERT INTO likes (comment_id, user_id) VALUES (?, ?)').run(id, req.user.id);
  }
  const count = db.prepare('SELECT COUNT(*) AS n FROM likes WHERE comment_id = ?').get(id).n;
  res.json({ ok: true, liked: !liked, likes: count });
});

router.delete('/:id', requireAuth, function (req, res) {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM comments WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: '评论不存在' });
  if (row.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: '无权删除该评论' });
  }
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM likes WHERE comment_id = ?').run(id);
    db.prepare('DELETE FROM comments WHERE id = ?').run(id);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  res.json({ ok: true });
});

module.exports = router;
