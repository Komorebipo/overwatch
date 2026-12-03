/* =========================================================
   守望先锋英雄档案 · Express 全栈服务入口
   静态托管现有前端 + RESTful API + JWT 认证 + SQLite
   ========================================================= */
'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const { db, initSchema } = require('./db');
const { seedContent } = require('./seed');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.join(__dirname, '..');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

app.disable('x-powered-by');
app.use(cors({
  origin: process.env.CORS_ORIGIN && process.env.CORS_ORIGIN !== '*'
    ? process.env.CORS_ORIGIN.split(',')
    : true,
  credentials: false
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

/* ---------- 初始化数据库与种子 ---------- */
initSchema();
seedContent(false);

/* ---------- 静态资源 ---------- */
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

/* 不对外暴露后端源码与配置 */
app.use(function (req, res, next) {
  if (/^\/(server|node_modules|package(-lock)?\.json|\.env|Dockerfile|docker-compose\.yml)/.test(req.path)) {
    return res.status(404).end();
  }
  next();
});

/* ---------- API 路由 ---------- */
app.get('/api/health', function (req, res) {
  const count = function (sql) { return db.prepare(sql).get().n; };
  res.json({
    ok: true,
    service: 'OVERWATCH ARCHIVE API',
    time: new Date().toISOString(),
    heroes: count('SELECT COUNT(*) AS n FROM heroes'),
    maps: count('SELECT COUNT(*) AS n FROM maps'),
    news: count('SELECT COUNT(*) AS n FROM news')
  });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/heroes', require('./routes/heroes'));
app.use('/api/maps', require('./routes/maps'));
app.use('/api/news', require('./routes/news'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/admin', require('./routes/admin'));

/* API 404 */
app.use('/api', function (req, res) {
  res.status(404).json({ error: '接口不存在' });
});

/* ---------- 前端静态站点 ---------- */
app.use(express.static(ROOT, {
  extensions: ['html'],
  index: 'index.html',
  dotfiles: 'deny'
}));

/* 未知路径回退到首页（hash 路由站点） */
app.use(function (req, res) {
  res.sendFile(path.join(ROOT, 'index.html'));
});

/* ---------- 错误处理 ---------- */
app.use(function (err, req, res, next) {
  console.error('[error]', err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.message || '服务器内部错误' });
});

app.listen(PORT, function () {
  console.log('');
  console.log('  OVERWATCH ARCHIVE · 全栈服务已启动');
  console.log('  ------------------------------------------');
  console.log('  站点：  http://localhost:' + PORT + '/');
  console.log('  后台：  http://localhost:' + PORT + '/admin.html');
  console.log('  接口：  http://localhost:' + PORT + '/api/health');
  console.log('  管理账号：' + (process.env.ADMIN_USERNAME || 'admin') + ' / ' + (process.env.ADMIN_PASSWORD || 'admin123'));
  console.log('');
});
