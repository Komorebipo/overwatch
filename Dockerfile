# 守望先锋英雄档案 · 全栈部署
# Node 24 内置 node:sqlite，无需安装原生编译依赖
FROM node:24-alpine

WORKDIR /app

# 先装依赖，利用镜像层缓存
COPY server/package*.json ./server/
RUN cd server && npm install --omit=dev

# 复制项目（前端静态站点 + 后端）
COPY . .

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

WORKDIR /app/server
CMD ["node", "app.js"]
