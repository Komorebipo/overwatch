# 守望同行 · 守望先锋英雄档案（全栈版）

基于前后端分离架构的守望先锋粉丝向档案系统：前端负责页面展示与交互，后端提供 RESTful API、用户认证、收藏/评论数据与后台内容管理。

- 首页：影视风长滚动概览
- 独立专题页：英雄（54）、地图（43）、模式、世界观、资讯
- 用户系统：注册 / 登录 / JWT 认证 / bcrypt 密码加密
- 互动功能：收藏同步数据库、英雄评论（默认待审核）、评论点赞
- 后台管理：英雄 / 地图 / 资讯增删改查、评论审核、用户管理、图片上传

## 图片示范

### 前台首页（数据库驱动）

![前台首页](docs/screenshots/fullstack-home.png)

首页保持原有影视风视觉，右上角新增账号入口；前端启动时通过 `/api/heroes`、`/api/maps`、`/api/news` 获取数据库数据，后端不可用时自动回退到静态数据。

### 登录 / 注册弹窗

![登录注册](docs/screenshots/fullstack-login.png)

使用 JWT + bcrypt 实现账号体系，登录状态保存在浏览器本地，收藏和评论会与数据库同步。

### 英雄详情与数据库评论

![评论功能](docs/screenshots/fullstack-comments.png)

登录后可在英雄档案页发表评论；新评论默认为“审核中”，点赞、删除与评论计数都会写入数据库。

### 后台管理概览

![后台概览](docs/screenshots/fullstack-admin-dashboard.png)

后台首页展示英雄、地图、资讯、用户、收藏、评论等实时统计，数据来自 `/api/admin/stats`。

### 后台评论审核

![评论审核](docs/screenshots/fullstack-admin-comments.png)

管理员可以审核、拒绝或删除评论，实现前台内容与后台管理的闭环。

更多前台页面截图：[首页](docs/screenshots/home.png) · [英雄列表](docs/screenshots/heroes.png) · [英雄详情](docs/screenshots/hero-detail.png) · [地图](docs/screenshots/maps.png) · [模式](docs/screenshots/modes.png) · [世界观](docs/screenshots/lore.png) · [资讯](docs/screenshots/news.png)

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript、Hash Router、Fetch API |
| 后端 | Node.js、Express 4 |
| 数据库 | SQLite（Node.js 内置 `node:sqlite`，无需原生编译） |
| 认证 | JWT（jsonwebtoken）+ bcryptjs |
| 上传 | Multer（本地 `server/uploads`） |
| 部署 | Docker / Docker Compose、Nginx 反向代理、PM2 |

## 目录结构

```text
overwatch-archive/
├── index.html              # 前台单页入口（hash 路由）
├── admin.html              # 后台管理入口
├── css/
│   ├── style.css           # 站点视觉系统
│   ├── app-fullstack.css   # 账号 / 评论 / 提示样式
│   └── admin.css           # 后台管理样式
├── js/
│   ├── data.js             # 精修英雄 / 地图 / 模式 / 时间线 / 资讯
│   ├── full-data.js        # 全英雄 / 全地图扩展数据
│   ├── api.js              # API 客户端（登录、收藏、评论、后台）
│   ├── app.js              # 前台交互与路由
│   └── admin.js            # 后台管理交互
├── assets/                 # 本地英雄 / 地图 / 首页图片
├── server/
│   ├── app.js              # Express 入口（静态托管 + API）
│   ├── db.js               # SQLite 连接与建表
│   ├── seed.js             # 种子数据（从 js/data.js 读取）
│   ├── middleware/auth.js  # JWT / 管理员中间件
│   ├── routes/             # auth / heroes / maps / news / favorites / comments / admin
│   ├── data/ow.db          # SQLite 数据库（运行时生成）
│   └── uploads/            # 上传图片（运行时生成）
├── Dockerfile
├── docker-compose.yml
└── nginx.conf
```

## 本地运行

要求：Node.js >= 22.5（推荐 24 LTS 及以上，使用内置 `node:sqlite`）。

```bash
cd server
npm install
npm start
```

打开：

- 前台：<http://localhost:3000/>
- 后台：<http://localhost:3000/admin.html>
- 健康检查：<http://localhost:3000/api/health>

首次启动会自动建表并写入种子数据（54 英雄 / 43 地图 / 6 条资讯）与管理员账号。

默认管理员：`admin` / `admin123`（可在 `server/.env` 中修改）。

### 环境变量（server/.env）

```ini
PORT=3000
JWT_SECRET=请替换为随机长字符串
DB_FILE=./data/ow.db
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
CORS_ORIGIN=*
```

### 重新导入种子数据

```bash
cd server
npm run seed        # 等价于 node seed.js --force
```

> 种子只重置英雄 / 地图 / 资讯，保留用户、收藏与评论。

## API 一览

所有需要登录的接口使用请求头：`Authorization: Bearer <token>`。

### 认证

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/register` | 注册 `{ username, password }` |
| POST | `/api/auth/login` | 登录，返回 `{ token, user }` |
| GET | `/api/auth/me` | 当前用户（需登录） |

### 内容（公开读取，写入需管理员）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/heroes?role=&q=&page=&pageSize=` | 英雄列表（分页 / 搜索 / 职责筛选） |
| GET | `/api/heroes/:id` | 英雄详情 |
| POST / PUT / DELETE | `/api/heroes` / `/api/heroes/:id` | 管理端增删改 |
| GET | `/api/maps?type=&q=&page=&pageSize=` | 地图列表 |
| GET | `/api/maps/:id` | 地图详情 |
| POST / PUT / DELETE | `/api/maps` / `/api/maps/:id` | 管理端增删改 |
| GET | `/api/news?page=&pageSize=` | 资讯列表 |
| POST / PUT / DELETE | `/api/news` / `/api/news/:id` | 管理端增删改 |

### 收藏与评论

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/favorites` | 我的收藏（需登录） |
| POST | `/api/favorites` | 添加收藏 `{ heroId }` |
| DELETE | `/api/favorites/:heroId` | 取消收藏 |
| GET | `/api/comments/:heroId` | 评论列表（含点赞数；登录后可见自己的待审评论） |
| POST | `/api/comments` | 发表评论 `{ heroId, content }`，默认 `pending` |
| POST | `/api/comments/:id/like` | 点赞 / 取消点赞 |
| DELETE | `/api/comments/:id` | 删除自己的评论（管理员可删任意） |

### 后台（需管理员）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/admin/stats` | 概览统计 |
| GET | `/api/admin/users` | 用户列表 |
| PUT | `/api/admin/users/:id/role` | 修改角色 `{ role }` |
| DELETE | `/api/admin/users/:id` | 删除用户及其数据 |
| GET | `/api/admin/comments?status=` | 评论审核列表 |
| PUT | `/api/admin/comments/:id/status` | 审核 `{ status: pending/approved/rejected }` |
| POST | `/api/admin/upload` | 图片上传（multipart，字段名 `file`） |

## 数据库表

| 表 | 作用 |
| --- | --- |
| `users` | 用户账号（密码 bcrypt 哈希、角色 user/admin） |
| `heroes` | 英雄资料（技能与配色以 JSON 存储） |
| `maps` | 地图资料（要点提示 JSON） |
| `news` | 资讯文章 |
| `favorites` | 用户收藏（user_id + hero_id 唯一） |
| `comments` | 用户评论（pending / approved / rejected） |
| `likes` | 评论点赞（comment_id + user_id 唯一） |

## 部署

### Docker Compose（推荐）

```bash
docker compose up -d --build
```

- 应用端口：`3000`
- 数据持久化：`ow-data`（SQLite）与 `ow-uploads`（上传图片）卷

### PM2

```bash
cd server
npm install --omit=dev
npm i -g pm2
pm2 start app.js --name overwatch-archive
pm2 save
```

### Nginx 反向代理

参考仓库根目录 `nginx.conf`：静态文件由 Nginx 托管，`/api` 与 `/uploads` 转发到 `127.0.0.1:3000`。

## 前后端降级说明

前端启动时会请求 `/api/heroes`、`/api/maps`、`/api/news`：

- 后端可用：使用数据库数据（后台修改即时生效）
- 后端不可用（例如直接用静态服务器打开）：自动回退到 `js/data.js` 本地数据，仅登录 / 收藏同步 / 评论不可用，页面展示不受影响

## 说明

本项目为课程设计性质的粉丝向作品，非官方站点。英雄与地图素材来自 OverFast 公共数据接口及暴雪官方影像资源，版权归原权利方所有，仅用于学习与展示。
