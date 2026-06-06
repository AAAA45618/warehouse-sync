FROM node:22-alpine

WORKDIR /app

# 安装依赖
COPY package*.json ./
RUN npm install

# 复制源码并构建
COPY tsconfig.json ./
COPY src/ ./src/
RUN npm run build

# 运行环境
ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "dist/app.js"]
