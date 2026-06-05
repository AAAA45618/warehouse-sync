# 蓟州蓝天仓库系统 — 云端部署操作手册

## 概述

本方案将后端部署到 Render.com（免费），数据库使用 MongoDB Atlas（免费），
手机 App 本地存储为主，通过"我的"页面手动云同步实现多端数据共享。

---

## 第一步：注册 GitHub 并推送代码

### 1.1 注册 GitHub
访问 https://github.com 注册账号（免费）

### 1.2 创建仓库
1. 登录 GitHub，点击右上角 "+" → "New repository"
2. 仓库名填：`warehouse-sync`
3. 选 **Private**（私有），不勾选任何初始化选项
4. 点击 "Create repository"

### 1.3 推送代码
在项目根目录（`warehouse-sync/`）打开 PowerShell，执行：

```powershell
cd "C:\Users\29597\WorkBuddy\2026-05-26-09-43-37\warehouse-sync"
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/warehouse-sync.git
git push -u origin main
```

> 推送时会弹出 GitHub 登录窗口，登录即可。

---

## 第二步：注册 MongoDB Atlas 并获取连接字符串

### 2.1 注册
访问 https://www.mongodb.com/cloud/atlas/register

### 2.2 创建免费集群
1. 登录后选 "Build a database"
2. 选 **FREE（M0）套餐**
3. 云服务商选 AWS，地区选 **Singapore**（ap-southeast-1）
4. 点击 "Create"

### 2.3 创建数据库用户
1. 左侧菜单 → "Database Access" → "Add New Database User"
2. 用户名：`warehouse`，密码：自定义（记好！）
3. 权限：Read and Write to Any Database
4. 点击 "Add User"

### 2.4 开放网络访问
1. 左侧菜单 → "Network Access" → "Add IP Address"
2. 点击 "Allow Access from Anywhere"（填入 0.0.0.0/0）
3. 点击 "Confirm"

### 2.5 获取连接字符串
1. 左侧菜单 → "Database" → 点击 "Connect"
2. 选 "Drivers"
3. 复制连接字符串，格式类似：
   ```
   mongodb+srv://warehouse:你的密码@cluster0.xxxxx.mongodb.net/warehouse
   ```
   > 注意把 `<password>` 替换成你的密码，末尾加上 `/warehouse`（数据库名）

---

## 第三步：在 Render.com 部署后端

### 3.1 注册 Render
访问 https://render.com，用 GitHub 账号登录

### 3.2 创建 Web Service
1. 点击 "New +" → "Web Service"
2. 连接你的 GitHub 仓库 `warehouse-sync`
3. 配置如下：

   | 字段 | 值 |
   |------|-----|
   | Name | jizhou-warehouse-server |
   | Root Directory | server |
   | Runtime | Node |
   | Build Command | `npm install && npm run build` |
   | Start Command | `npm start` |
   | Instance Type | **Free** |

### 3.3 配置环境变量
在 "Environment Variables" 部分添加：

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | （粘贴第二步的连接字符串） |
| `JWT_SECRET` | （随机填一串字符，如：`blueSky2026rescue!`） |
| `JWT_REFRESH_SECRET` | （另一串随机字符） |

### 3.4 部署
点击 "Create Web Service"，等待约 3-5 分钟完成部署。

部署完成后，你会得到一个类似这样的地址：
```
https://jizhou-warehouse-server.onrender.com
```

### 3.5 验证部署
访问 `https://jizhou-warehouse-server.onrender.com/health`，
返回 `{"status":"ok","timestamp":"..."}` 表示部署成功。

---

## 第四步：在手机 App 上配置云端地址

1. 打开 App → 底部导航 "我的"
2. 找到"多端同步（云端）"区域
3. 点击"配置云端服务器地址"
4. 填入：`https://jizhou-warehouse-server.onrender.com`
5. 点击保存

---

## 使用云同步

### 上传数据到云端
"我的" → "上传本地数据到云端" → 本地数据覆盖到云端（所有人都能下载到这份数据）

### 从云端下载数据
"我的" → "从云端下载数据到本地" → 云端数据覆盖到本地（⚠️ 会覆盖本地，先备份！）

### 多人协作建议流程
1. 只有一人负责"上传"到云端（避免冲突）
2. 其他人只"下载"同步最新数据
3. 每天结束操作后，由队长或管理员上传一次

---

## 免费套餐限制说明

| 服务 | 限制 |
|------|------|
| Render Free | 每月 750 小时（约够用），空闲 15 分钟后休眠，首次访问需等待约 30 秒 |
| MongoDB Atlas M0 | 512MB 存储，存储装备数据绰绰有余 |

> **Render 休眠问题**：点同步按钮后如果 30 秒内没有响应，等待一下再试，那是服务在唤醒。
> 可以升级到 Starter（$7/月）避免休眠，但对内部工具来说免费套餐完全够用。

---

## 故障排查

| 问题 | 解决方法 |
|------|---------|
| 上传/下载一直失败 | 检查云端地址是否以 `https://` 开头，末尾不要有 `/` |
| /health 访问不通 | Render 部署日志里查看具体错误 |
| MongoDB 连接失败 | 检查 Atlas Network Access 是否允许 0.0.0.0/0 |
| 上传成功但数据丢失 | 检查 MongoDB Atlas 数据库，查看 equipment 和 records 集合 |
