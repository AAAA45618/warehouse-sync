# 蓟州蓝天救援队仓库管理系统 - 交付概览

**更新时间**：2026-05-28

---

## TL;DR

全栈仓库管理系统已完成开发并通过本地持久化联调验证。新增备份/恢复走后端 API、一键启动脚本，前后端 TypeScript 0 错误，Docker Desktop 已安装（需手动打开方可使用 Docker Compose 部署）。

---

## 交付状态

| 项目 | 状态 |
|------|------|
| 前端 (React 18 + MUI v5) | ✅ 完成，TypeScript 0 错误 |
| 后端 (Node.js + Express + Socket.IO) | ✅ 完成，TypeScript 0 错误 |
| 持久化 MongoDB 连接 | ✅ 已验证（MongoDB 8.3.2，D:\MongoDB） |
| 环境变量配置 | ✅ MONGODB_URI 用户级持久化 + server/.env |
| E2E API 测试 | ✅ 6/6 通过（含登录持久化验证） |
| 备份导出/导入 | ✅ 走后端 /api/data/export 和 /api/data/import |
| 一键启动脚本 | ✅ start-dev.bat（开发）/ start-docker.bat（生产） |
| Docker Desktop | ✅ 已安装（v29.4.3 + Compose v5.1.3） |
| WSL2 | ✅ 已安装（v2.7.3），页面文件已配置（8192~16384MB） |
| Docker Compose 部署 | ⚠️ 需手动打开 Docker Desktop 后执行 |

---

## 系统架构

```
前端 (Vite + React 18 + TypeScript + MUI v5)
  ↓ HTTP /api/*  ↓ WebSocket /socket.io
后端 (Node.js + Express + Socket.IO + Mongoose)
  ↓
MongoDB 8.3.2 (D:\MongoDB, 127.0.0.1:27017)
```

**实时同步**：Socket.IO 房间 `warehouse`，5 种事件（equipment:created/updated/deleted, record:created, settings:updated）

---

## 文件清单（关键文件）

### 前端
- `src/pages/` — 4 个页面（仪表盘、器材管理、记录、我的）
- `src/components/` — 通用组件（TopBar、TabNav、LoadingScreen 等）
- `src/services/api.ts` — axios 封装，JWT 自动刷新
- `src/services/socket.ts` — Socket.IO 客户端
- `src/hooks/useSocket.ts` — 实时同步 hook
- `vite.config.ts` — 代理到 127.0.0.1:3000（修复 IPv6 问题）

### 后端
- `server/src/app.ts` — Express + Socket.IO 服务入口，mongodb-memory-server 开发模式
- `server/src/models/` — Equipment、Record、User、Settings 模型
- `server/src/routes/` — auth、equipments、records、settings 路由
- `server/src/middleware/auth.ts` — JWT 认证中间件
- `server/.env` — 本地持久化配置（MONGODB_URI + JWT 密钥）

### Docker
- `docker/docker-compose.yml` — 3 服务编排（mongo + server + nginx）
- `docker/Dockerfile.server` — Node.js 后端镜像
- `docker/Dockerfile.client` — Nginx + React 前端镜像
- `docker/nginx/default.conf` — Nginx 反向代理配置
- `docker/.env.example` — 生产环境配置模板

---

## 本地开发启动

```powershell
# 1. 确认 MongoDB 服务运行（已设为自动启动）
Get-Service MongoDB

# 2. 启动后端（终端1）
cd warehouse-sync/server
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/warehouse"
node --import tsx/esm src/app.ts

# 3. 启动前端（终端2）
cd warehouse-sync
node node_modules/vite/bin/vite.js --host

# 4. 访问
# 本机: http://localhost:5173
# 同网络手机: http://192.168.1.98:5173
```

---

## Docker Compose 部署

### 当前问题
Docker Desktop 的 Linux 引擎（基于 WSL2）无法启动，原因：**系统页面文件（虚拟内存）太小**。

错误信息：`页面文件太小，无法完成操作`

### 解决步骤

**第一步：增大页面文件**
1. 右键"此电脑" → 属性 → 高级系统设置
2. 性能 → 设置 → 高级 → 虚拟内存 → 更改
3. 取消勾选"自动管理所有驱动器的分页文件大小"
4. 选择 C 盘 → 自定义大小
5. 初始大小：`8192 MB`，最大值：`16384 MB`
6. 点击"设置" → 确定 → **重启电脑**

**第二步：重启后启动 Docker Desktop**
```powershell
# 验证 WSL2 docker-desktop 状态
wsl --list --verbose
# 应看到 docker-desktop Running

# 验证 Docker 引擎
docker ps
```

**第三步：配置镜像加速（国内网络）**

打开 Docker Desktop → Settings → Docker Engine，添加：
```json
{
  "registry-mirrors": [
    "https://docker.1ms.run",
    "https://docker.xuanyuan.me"
  ]
}
```
点击 Apply & Restart。

**第四步：构建并启动**
```powershell
cd warehouse-sync

# 构建镜像
docker-compose -f docker/docker-compose.yml build

# 启动所有服务
docker-compose -f docker/docker-compose.yml up -d

# 查看状态
docker-compose -f docker/docker-compose.yml ps

# 访问
# http://localhost  （Nginx 80 端口）
```

---

## 微信登录接入

接口预留在 `POST /api/auth/wechat`（目前返回 501），接入步骤：

1. 申请微信公众平台/开放平台 AppID 和 AppSecret
2. 在 `server/.env` 中添加：
   ```
   WECHAT_APP_ID=your_app_id
   WECHAT_APP_SECRET=your_app_secret
   ```
3. 实现 `server/src/routes/auth.ts` 中的 `/wechat` 路由（OAuth2.0 code 换 token）

---

## API 接口汇总

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 注册（phone + password + name） |
| POST | /api/auth/login | 登录（phone + password） |
| POST | /api/auth/refresh | 刷新 Token |
| GET | /api/auth/me | 当前用户信息 |
| GET | /api/equipments | 查询器材列表（支持搜索/分页） |
| POST | /api/equipments | 创建器材 |
| PUT | /api/equipments/:id | 更新器材 |
| DELETE | /api/equipments/:id | 删除器材 |
| POST | /api/records | 创建操作记录（入库/出库/报损） |
| GET | /api/records | 查询记录列表 |
| GET | /api/settings | 获取设置 |
| PUT | /api/settings | 更新设置 |

---

## 已知问题

1. **Docker Compose 本地构建**：需先解决 WSL2 虚拟内存问题（见上方解决步骤）
2. **微信登录**：接口预留，尚未实现（需要公众平台权限）
3. **mongodb-memory-server**：仅用于无 `MONGODB_URI` 时的开发回退，生产不会触发
