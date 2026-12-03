/* 用户注册 / 登录 / 当前用户 */
'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { sign, requireAuth } = require('../middleware/auth');

const router = express.Router();

function publicUser(row) {
  return { id: row.id, username: row.username, role: row.role, created_at: row.created_at };
}

router.post('/register', function (req, res) {
  const username = String((req.body && req.body.username) || '').trim();
  const password = String((req.body && req.body.password) || '');

  if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]{3,20}$/.test(username)) {
    return res.status(400).json({ error: '用户名需为 3-20 位字母、数字、下划线或中文' });
  }
  if (password.length < 6 || password.length > 64) {
    return res.status(400).json({ error: '密码长度需为 6-64 位' });
  }

  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exists) return res.status(409).json({ error: '用户名已被占用' });

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
    .run(username, hash, 'user');
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);

  return res.status(201).json({ token: sign(row), user: publicUser(row) });
});

router.post('/login', function (req, res) {
  const username = String((req.body && req.body.username) || '').trim();
  const password = String((req.body && req.body.password) || '');
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }
  return res.json({ token: sign(row), user: publicUser(row) });
});

router.get('/me', requireAuth, function (req, res) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!row) return res.status(401).json({ error: '账号不存在' });
  return res.json({ user: publicUser(row) });
});

module.exports = router;
