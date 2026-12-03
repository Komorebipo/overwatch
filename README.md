# 守望同行 · Overwatch Archive

一个纯静态的守望先锋粉丝向英雄档案站，以“英雄叙事”的方式重新组织英雄、地图、模式、世界观与资讯内容。项目是课程设计作品，非官方站点，仅用于学习与展示。

## 项目亮点

- 无需构建工具：原生 HTML / CSS / JavaScript，直接部署到任意静态服务器。
- Hash 路由：首页、英雄、地图、模式、世界观、资讯、关于各自独立成页，支持浏览器前进/后退。
- 数据规模：54 位英雄、43 张地图、5 种玩法、7 个纪元、8 个竞技段位。
- 交互功能：职责/地图类型筛选、英雄搜索、英雄收藏（`localStorage`）、标签页切换、图片灯箱、CG 弹窗、移动端全屏菜单。
- 视觉系统：深空冷色 + 橙色强调的电影感排版，桌面端与移动端均有适配。

## 图片示范

### 首页首屏

![首页首屏](docs/screenshots/home.png)

首页以大幅英雄影像和六个内容入口作为档案总览，向下滚动可查看英雄群像、战场、模式与世界观概览。

### 英雄列表：筛选与搜索

![英雄列表](docs/screenshots/heroes.png)

按重装 / 输出 / 支援筛选英雄，支持中英文名、英文名与 ID 搜索，也可以切换到“收藏”视图。

### 英雄详情：档案标签页

![猎空英雄档案](docs/screenshots/hero-detail.png)

点击英雄卡片进入独立档案页，包含背景、技能、语音、皮肤四个标签页，点击头图可放大查看。

### 战场地图：分类与卡片

![战场地图](docs/screenshots/maps.png)

地图按推车、占点、攻防、混合、机动推进、闪点与交锋分类；点击卡片查看地图要点。

### 游戏模式与段位

![游戏模式](docs/screenshots/modes.png)

模式页展示五种玩法、竞技段位阶梯和核心规则说明。

### 世界观纪元

![世界观](docs/screenshots/lore.png)

世界观页以时间轴呈现从智械危机到英雄归来的编年史，并提供阵营卡片与 CG 影像入口。

### 资讯列表

![资讯](docs/screenshots/news.png)

资讯按时间倒序排列，点击条目可在弹窗中阅读完整内容。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 结构 | HTML5 |
| 样式 | CSS3（变量、Grid、Flexbox、媒体查询、动画） |
| 交互 | 原生 JavaScript（ES5 语法 + 少量 ES6 API） |
| 路由 | `location.hash` + `hashchange` |
| 数据 | `js/data.js`、`js/full-data.js` 静态数据 |
| 图片 | `assets/heroes/`、`assets/maps/` 本地 JPG |

## 目录结构

```text
overwatch-archive/
├── index.html             # 页面结构与所有独立视图
├── css/
│   └── style.css          # 视觉系统与响应式样式
├── js/
│   ├── data.js            # 基础数据（ heroes / maps / modes 等 ）
│   ├── full-data.js       # OverFast 扩展数据
│   └── app.js             # 路由、渲染与交互逻辑
├── assets/
│   ├── home.jpg           # 首页头图
│   ├── lore.jpg           # 世界观背景
│   ├── heroes/            # 英雄官方影像（54 张）
│   └── maps/              # 地图影像（41 张）
├── docs/
│   └── screenshots/       # README 示范截图
└── README.md
```

## 本地运行

推荐使用本地静态服务器，避免部分浏览器对 `file://` 协议的图片或脚本限制：

```bash
cd overwatch-archive
python -m http.server 4173
```

然后打开 <http://127.0.0.1:4173/>。

也可以直接双击 `index.html` 打开，项目没有依赖安装或构建步骤。

## 部署到 GitHub Pages

1. 将本项目推送到 GitHub 仓库。
2. 进入仓库 `Settings` → `Pages`。
3. `Source` 选择 `Deploy from a branch`，分支选择 `main`，目录选择 `/ (root)`。
4. 保存后等待部署完成，访问 `https://<用户名>.github.io/<仓库名>/`。

项目使用相对路径引用资源，可以直接部署在仓库子路径下。

## 数据来源与声明

- 英雄与地图扩展数据来自 [OverFast API](https://overfast-api.tekrop.fr/)。
- 英雄与地图影像来自守望先锋官方素材及 OverFast 公共接口，已下载到 `assets/` 以保证离线可用。
- 部分地图暂无官方截图，页面使用设计化占位封面。
- CG 影像通过 YouTube 嵌入，需要联网访问。
- 本项目为非商业课程作业，守望先锋及相关素材版权归暴雪娱乐所有。
