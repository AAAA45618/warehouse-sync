# 蓟州蓝天仓库系统 — 云端部署操作手册

## 概述

本方案将后端部署到 Fly.io（免费 $5/月额度），数据库使用 MongoDB Atlas（免费），
手机 App 本地存储为主，通过"我的"页面手动云同步实现多端数据共享。

> ⚠️ Zeabur 免费层不含服务器托管（仅管理面板免费），已改为 Fly.io。

---

## 第一步：注册 GitHub 并推送代码 ✅ 已完成

代码已推送到：`https://github.com/AAAA45618/warehouse-sync`

---

## 第二步：MongoDB Atlas ✅ 已完成

| 配置项 | 值 |
|--------|-----|
| 集群 | `cluster0.cjjgokm.mongodb.net` |
| 用户名 | `zhangenze` |
| 密码 | `rHjQ7xe3eS4NUS` |
| 数据库 | `warehouse` |
| IP白名单 | `0.0.0.0/0`（任何地方均可访问） |

连接字符串：
```
mongodb+srv://zhangenze:rHjQ7xe3eS4NUS@cluster0.cjjgokm.mongodb.net/warehouse?retryWrites=true&w=majority&appName=Cluster0
```

---

## 第三步：在 Fly.io 部署后端

> 为什么选 Fly.io？
> - 免费额度 $5/月（够用）
> - 国内可直接访问，无需 VPN
> - 支持 Docker 部署，自动 HTTPS
> - 新加坡节点，延迟低

### 3.1 准备工作（已完成 ✅）

项目中已创建以下文件：
- `server/Dockerfile` — Docker 构建配置
- `server/fly.toml` — Fly.io 部署配置
- `server/.dockerignore` — 排除不必要的文件

### 3.2 注册 Fly.io

1. 浏览器打开 **https://fly.io**
2. 点 **"Sign Up"** → 用 **GitHub 账号登录**
3. 首次注册可能需要绑信用卡（验证身份，免费额度内不扣钱）
   > 如果不想绑卡，可以跳过，但功能受限

### 3.3 安装 Flyctl CLI（需要在本机执行一次）

打开 PowerShell，运行：

```powershell
iwr https://fly.io/install.ps1 -UseBasicParsing | iex
```

安装完成后**关闭并重新打开** PowerShell。

### 3.4 登录 Fly.io

```powershell
flyctl auth login
```

会打开浏览器让你授权 GitHub。

### 3.5 创建应用并设置密钥

```powershell
cd "C:\Users\29597\WorkBuddy\2026-05-26-09-43-37\warehouse-sync\server"

# 创建 Fly.io 应用
flyctl apps create jizhou-warehouse-server

# 设置环境变量（连接 MongoDB Atlas）
flyctl secrets set MONGODB_URI="mongodb+srv://zhangenze:rHjQ7xe3eS4NUS@cluster0.cjjgokm.mongodb.net/warehouse?retryWrites=true&w=majority&appName=Cluster0" -a jizhou-warehouse-server

flyctl secrets set JWT_SECRET="blueSky2026rescue!" -a jizhou-warehouse-server

flyctl secrets set JWT_REFRESH_SECRET="jizhouRescueRefresh2026!" -a jizhou-warehouse-server
```

### 3.6 部署

```powershell
flyctl deploy -a jizhou-warehouse-server
```

等待 2-3 分钟，看到 `v1 deployed successfully` 即为成功。

### 3.7 获取地址

```powershell
flyctl info -a jizhou-warehouse-server
```

会显示类似：`Hostname = jizhou-warehouse-server.fly.dev`

> 如果没有显示 Hostname，运行：
> ```powershell
> flyctl ips list -a jizhou-warehouse-server
> ```

### 3.8 验证部署

访问 `https://jizhou-warehouse-server.fly.dev/health`

返回 `{"status":"ok","timestamp":"..."}` 表示成功！

---

## 第四步：在手机 App 上配置云端地址

1. 打开 App → 底部导航 "我的"
2. 找到"多端同步（云端）"区域
3. 点击"配置云端服务器地址"
4. 填入：`https://jizhou-warehouse-server.fly.dev`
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
| Fly.io Free | $5/月免费额度，256MB 内存，1 个共享 CPU |
| MongoDB Atlas M0 | 512MB 存储，存储装备数据绰绰有余 |

---

## 故障排查

| 问题 | 解决方法 |
|------|---------|
| 上传/下载一直失败 | 检查云端地址是否以 `https://` 开头，末尾不要有 `/` |
| /health 访问不通 | `flyctl logs -a jizhou-warehouse-server` 查看日志 |
| MongoDB 连接失败 | 检查 Atlas Network Access 是否允许 0.0.0.0/0 |
| `flyctl not found` | 关闭 PowerShell 后重新打开，或运行 `$env:PATH += ";$env:USERPROFILE\.fly\bin"` |
