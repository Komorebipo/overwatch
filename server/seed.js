/* =========================================================
   种子数据：从 js/data.js 与 js/full-data.js 读取 54 英雄 / 43 地图 / 资讯
   用法：node seed.js --force
   ========================================================= */
'use strict';

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const bcrypt = require('bcryptjs');
const { db, initSchema, DB_FILE } = require('./db');

function loadFrontendData() {
  const sandbox = { window: {}, console };
  vm.createContext(sandbox);

  ['data.js', 'full-data.js'].forEach(function (name) {
    const file = path.join(__dirname, '..', 'js', name);
    const code = fs.readFileSync(file, 'utf8');
    vm.runInContext(code, sandbox, { filename: name });
  });

  return { base: sandbox.window.OW, full: sandbox.window.OW_FULL || {} };
}

function buildCollections() {
  const { base, full } = loadFrontendData();
  if (!base) throw new Error('读取 js/data.js 失败');

  const heroes = [];
  const heroIds = {};
  [].concat(base.heroes || [], full.heroes || []).forEach(function (h) {
    if (!h || !h.id || heroIds[h.id]) return;
    heroIds[h.id] = true;
    heroes.push({
      id: h.id,
      name: h.name || h.id,
      en: h.en || '',
      role: h.role || 'damage',
      origin: h.origin || '',
      difficulty: Number(h.difficulty) || 1,
      tagline: h.tagline || '',
      bio: h.bio || '',
      story: h.story || '',
      voice: h.voice || '',
      palette: h.palette || ['#3d6fb8', '#f99e1a'],
      skills: h.skills || [],
      art: './assets/heroes/' + h.id + '.jpg'
    });
  });

  const maps = [];
  const mapKeys = {};
  [].concat(base.maps || [], full.maps || []).forEach(function (m) {
    if (!m || !m.id || mapKeys[m.en || m.id]) return;
    mapKeys[m.en || m.id] = true;
    const noShot = m.id === 'grimsvotn' || m.id === 'neon-junction';
    maps.push({
      id: m.id,
      name: m.name || m.id,
      en: m.en || '',
      type: m.type || 'control',
      location: m.location || '',
      desc: m.desc || '',
      tips: m.tips || [],
      art: noShot ? '' : './assets/maps/' + m.id + '.jpg'
    });
  });

  const news = (base.news || []).map(function (n) {
    return {
      date: n.date || '',
      cat: n.cat || '',
      title: n.title || '',
      excerpt: n.excerpt || '',
      body: n.body || '',
      cover: ''
    };
  });

  return { heroes, maps, news };
}

function ensureAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) return;
  const hash = bcrypt.hashSync(password, 10);
  db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
    .run(username, hash, 'admin');
  console.log('[seed] 管理员账号已创建:', username);
}

function seedContent(force) {
  initSchema();
  ensureAdmin();

  const count = db.prepare('SELECT COUNT(*) AS n FROM heroes').get().n;
  const newsCount = db.prepare('SELECT COUNT(*) AS n FROM news').get().n;
  if (!force && count > 0 && newsCount > 0) {
    console.log('[seed] 已存在数据，跳过种子（heroes=' + count + ', news=' + newsCount + '）');
    return;
  }

  const { heroes, maps, news } = buildCollections();

  db.exec('BEGIN');
  try {
    if (force) {
      db.exec('DELETE FROM heroes; DELETE FROM maps; DELETE FROM news;');
    }

    const insertHero = db.prepare(`
      INSERT OR REPLACE INTO heroes
      (id, name, en, role, origin, difficulty, tagline, bio, story, voice, palette, skills, art)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    heroes.forEach(function (h) {
      insertHero.run(
        h.id, h.name, h.en, h.role, h.origin, h.difficulty, h.tagline, h.bio,
        h.story, h.voice, JSON.stringify(h.palette), JSON.stringify(h.skills), h.art
      );
    });

    const insertMap = db.prepare(`
      INSERT OR REPLACE INTO maps (id, name, en, type, location, desc, tips, art)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    maps.forEach(function (m) {
      insertMap.run(m.id, m.name, m.en, m.type, m.location, m.desc, JSON.stringify(m.tips), m.art);
    });

    if (force || newsCount === 0) {
      const insertNews = db.prepare(`
        INSERT INTO news (date, cat, title, excerpt, body, cover)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      news.forEach(function (n) {
        insertNews.run(n.date, n.cat, n.title, n.excerpt, n.body, n.cover);
      });
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  console.log('[seed] 完成：英雄 ' + heroes.length + '，地图 ' + maps.length + '，资讯 ' + news.length);
  console.log('[seed] 数据库文件：' + DB_FILE);
}

if (require.main === module) {
  seedContent(process.argv.includes('--force'));
}

module.exports = { seedContent, buildCollections };
