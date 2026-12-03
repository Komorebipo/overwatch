/* =========================================================
   SQLite 数据访问层（Node.js 内置 node:sqlite，无需原生编译）
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DB_FILE = process.env.DB_FILE
  ? path.resolve(__dirname, process.env.DB_FILE)
  : path.join(__dirname, 'data', 'ow.db');

fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS heroes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      en TEXT,
      role TEXT NOT NULL,
      origin TEXT,
      difficulty INTEGER DEFAULT 1,
      tagline TEXT,
      bio TEXT,
      story TEXT,
      voice TEXT,
      palette TEXT,
      skills TEXT,
      art TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS maps (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      en TEXT,
      type TEXT NOT NULL,
      location TEXT,
      desc TEXT,
      tips TEXT,
      art TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      cat TEXT,
      title TEXT NOT NULL,
      excerpt TEXT,
      body TEXT,
      cover TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      hero_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, hero_id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hero_id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      comment_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      UNIQUE (comment_id, user_id)
    );

    CREATE INDEX IF NOT EXISTS idx_comments_hero ON comments (hero_id, status);
    CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites (user_id);
    CREATE INDEX IF NOT EXISTS idx_likes_comment ON likes (comment_id);
  `);
}

function parseJSON(value, fallback) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch (e) { return fallback; }
}

function heroRowToJson(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    en: row.en,
    role: row.role,
    origin: row.origin,
    difficulty: row.difficulty,
    tagline: row.tagline,
    bio: row.bio,
    story: row.story,
    voice: row.voice,
    palette: parseJSON(row.palette, ['#3d6fb8', '#f99e1a']),
    skills: parseJSON(row.skills, []),
    art: row.art || ''
  };
}

function mapRowToJson(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    en: row.en,
    type: row.type,
    location: row.location,
    desc: row.desc,
    tips: parseJSON(row.tips, []),
    art: row.art || ''
  };
}

module.exports = { db, initSchema, DB_FILE, heroRowToJson, mapRowToJson };
