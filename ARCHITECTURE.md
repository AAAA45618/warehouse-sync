# 蓟州蓝天救援队仓库管理系统 — 架构设计文档

> **版本**: v1.0  
> **日期**: 2025-05-26  
> **架构师**: 高见远

---

## 目录

1. [系统架构图](#1-系统架构图)
2. [技术选型说明](#2-技术选型说明)
3. [API 接口列表](#3-api-接口列表)
4. [数据库 Schema](#4-数据库-schema)
5. [实时同步流程](#5-实时同步流程)
6. [认证流程](#6-认证流程)
7. [文件目录结构](#7-文件目录结构)
8. [Docker 部署方案](#8-docker-部署方案)
9. [依赖包列表](#9-依赖包列表)
10. [任务分解](#10-任务分解)

---

## 1. 系统架构图

```mermaid
graph TB
    subgraph 客户端["前端 (React H5)"]
        UI[MUI 组件层]
        Store[状态管理 useStore]
        SocketClient[Socket.IO Client]
        APIClient[Axios HTTP Client]
    end

    subgraph 服务端["后端 (Node.js + Express)"]
        Gateway[Express Router]
        AuthMW[JWT 认证中间件]
        AuthCtrl[认证控制器]
        EquipCtrl[装备控制器]
        RecordCtrl[记录控制器]
        SettingCtrl[设置控制器]
        FileCtrl[文件控制器]
        DataCtrl[数据管理控制器]
        SocketHub[Socket.IO Server]
    end

    subgraph 存储["数据层"]
        MongoDB[(MongoDB)]
        FS[文件系统 /uploads]
    end

    subgraph 部署["Docker 部署"]
        Nginx[Nginx 反向代理]
        NodeContainer[Node.js 容器]
        MongoContainer[MongoDB 容器]
    end

    UI --> Store
    Store --> SocketClient
    Store --> APIClient

    APIClient --> Nginx
    SocketClient --> Nginx
    Nginx --> Gateway
    Nginx --> SocketHub

    Gateway --> AuthMW
    AuthMW --> AuthCtrl
    AuthMW --> EquipCtrl
    AuthMW --> RecordCtrl
    AuthMW --> SettingCtrl
    AuthMW --> FileCtrl
    AuthMW --> DataCtrl

    AuthCtrl --> MongoDB
    EquipCtrl --> MongoDB
    RecordCtrl --> MongoDB
    SettingCtrl --> MongoDB
    FileCtrl --> MongoDB
    FileCtrl --> FS
    DataCtrl --> MongoDB

    SocketHub -->|广播变更| SocketClient

    Nginx --> NodeContainer
    NodeContainer --> MongoContainer
```

### 架构分层说明

| 层级 | 职责 | 技术组件 |
|------|------|----------|
| **接入层** | 静态资源托管、反向代理、SSL终止 | Nginx |
| **应用层** | 业务逻辑、REST API、实时推送 | Express + Socket.IO |
| **数据层** | 数据持久化、文件存储 | MongoDB + 文件系统 |

---

## 2. 技术选型说明

### 2.1 后端框架：Node.js + Express

| 选型 | 理由 |
|------|------|
| **Node.js** | 与前端统一语言（JavaScript/TypeScript），降低团队技术栈切换成本；非阻塞I/O适合实时应用 |
| **Express** | 最成熟的Node.js Web框架，中间件生态丰富，轻量灵活 |

### 2.2 实时通信：Socket.IO

| 选型 | 理由 |
|------|------|
| **Socket.IO** | 自动降级（WebSocket → HTTP长轮询）；内置房间机制（按仓库分组广播）；断线自动重连；namespace隔离 |

**备选排除**：原生WebSocket（需自行实现重连/房间/降级）、SockJS（功能不如Socket.IO全面）

### 2.3 数据库：MongoDB

| 选型 | 理由 |
|------|------|
| **MongoDB** | 文档型数据库，灵活Schema适合装备数据字段多变的场景；JSON原生存储，前后端数据格式统一；水平扩展能力强 |

### 2.4 认证：JWT

| 选型 | 理由 |
|------|------|
| **JWT (Access + Refresh Token)** | 无状态认证，适合多设备场景；Access Token短期有效（2h），Refresh Token长期有效（7d）；易于横向扩展 |

### 2.5 文件上传：Multer

| 选型 | 理由 |
|------|------|
| **Multer** | Express官方推荐的文件上传中间件；支持内存/磁盘存储；可限制文件大小和类型 |

### 2.6 实时同步策略

| 策略 | 实现 |
|------|------|
| **Last-Write-Wins** | 基于updatedAt时间戳，最后写入的客户端数据覆盖旧数据 |
| **全量+增量** | 首次连接拉取全量数据；断线重连后基于lastSyncTimestamp拉取增量更新 |
| **操作广播** | 服务端数据变更后通过Socket.IO广播到同一仓库的所有在线客户端 |

---

## 3. API 接口列表

### 3.1 通用响应格式

```typescript
// 成功响应
{
  "code": 0,
  "data": T,
  "message": "success"
}

// 错误响应
{
  "code": 40001,       // 业务错误码
  "data": null,
  "message": "错误描述"
}
```

### 3.2 认证接口

| 方法 | 路径 | 描述 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| POST | `/api/auth/register` | 用户注册 | `{ phone, password, name }` | `{ user, accessToken, refreshToken }` |
| POST | `/api/auth/login` | 账号密码登录 | `{ phone, password }` | `{ user, accessToken, refreshToken }` |
| POST | `/api/auth/wechat` | 微信扫码登录（预留） | `{ code }` | `{ user, accessToken, refreshToken }` |
| POST | `/api/auth/refresh` | 刷新Token | `{ refreshToken }` | `{ accessToken, refreshToken }` |
| GET | `/api/auth/me` | 获取当前用户信息 | — | `User` |

### 3.3 装备接口

| 方法 | 路径 | 描述 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| GET | `/api/equipments` | 装备列表（分页+筛选） | Query: `?page=1&pageSize=20&category=xxx&status=xxx&keyword=xxx` | `{ list: Equipment[], total: number, page: number, pageSize: number }` |
| GET | `/api/equipments/:id` | 装备详情 | — | `Equipment` |
| POST | `/api/equipments` | 创建装备 | `CreateEquipmentDTO` | `Equipment` |
| PUT | `/api/equipments/:id` | 更新装备 | `UpdateEquipmentDTO` | `Equipment` |
| DELETE | `/api/equipments/:id` | 删除装备 | — | `{ deleted: true }` |
| POST | `/api/equipments/batch-inbound` | 批量入库 | `{ items: BatchInboundItem[] }` | `{ equipments: Equipment[], records: OperationRecord[] }` |
| POST | `/api/equipments/batch-outbound` | 批量出库 | `{ items: BatchOutboundItem[] }` | `{ records: OperationRecord[] }` |
| POST | `/api/equipments/:id/outbound` | 出库操作 | `{ quantity, operator, reason, remark, image }` | `OperationRecord` |
| POST | `/api/equipments/:id/damage` | 报损操作 | `{ quantity, operator, reason, remark, image }` | `OperationRecord` |

### 3.4 操作记录接口

| 方法 | 路径 | 描述 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| GET | `/api/records` | 操作记录列表 | Query: `?page=1&pageSize=20&type=xxx&equipmentId=xxx&startDate=xxx&endDate=xxx` | `{ list: OperationRecord[], total: number }` |
| POST | `/api/records` | 创建操作记录 | `CreateRecordDTO` | `OperationRecord` |
| DELETE | `/api/records` | 清空所有记录 | — | `{ deleted: true }` |

### 3.5 系统设置接口

| 方法 | 路径 | 描述 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| GET | `/api/settings` | 获取系统设置 | — | `Settings` |
| PUT | `/api/settings` | 更新系统设置 | `UpdateSettingsDTO` | `Settings` |

### 3.6 文件上传接口

| 方法 | 路径 | 描述 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| POST | `/api/files/upload` | 上传图片 | `multipart/form-data` { file } | `{ url, fileId }` |
| GET | `/api/files/:id` | 获取图片 | — | 图片二进制流 |

### 3.7 数据管理接口

| 方法 | 路径 | 描述 | 请求体 | 响应 data |
|------|------|------|--------|-----------|
| GET | `/api/data/export` | 导出备份 | — | `{ equipment: Equipment[], records: OperationRecord[], settings: Settings, exportedAt: string }` |
| POST | `/api/data/import` | 导入恢复 | `{ equipment, records, settings }` | `{ imported: { equipments: number, records: number } }` |

### 3.8 DTO 定义

```typescript
// 创建装备
interface CreateEquipmentDTO {
  code: string;
  name: string;
  brand: string;
  category: string;
  location: string;
  stock: number;
  minStock: number;
  status: string;
  weight: number;
  volume: number;
  packaging: string;
  inDate: string;
  inOperator: string;
  remark: string;
  image: string;       // base64 或 文件URL
  expiryDate: string;
}

// 更新装备
interface UpdateEquipmentDTO extends Partial<CreateEquipmentDTO> {}

// 批量入库项
interface BatchInboundItem {
  name: string;
  code: string;
  brand: string;
  category: string;
  quantity: number;
  location: string;
  operator: string;
}

// 批量出库项
interface BatchOutboundItem {
  equipmentId: string;
  quantity: number;
  operator: string;
  reason: string;
}

// 创建操作记录
interface CreateRecordDTO {
  type: 'in' | 'out' | 'damage' | 'batch_in' | 'batch_out';
  equipmentId: string;
  quantity: number;
  operator: string;
  reason: string;
  remark?: string;
  image?: string;
}

// 更新设置
interface UpdateSettingsDTO {
  warehouseName?: string;
  adminName?: string;
  alertThreshold?: number;
  categories?: string;
}
```

### 3.9 Socket.IO 事件定义

| 方向 | 事件名 | 数据 | 描述 |
|------|--------|------|------|
| Client → Server | `join:warehouse` | `{ warehouseId: string }` | 加入仓库房间 |
| Client → Server | `sync:request` | `{ lastSyncTimestamp: string }` | 请求增量同步 |
| Server → Client | `sync:full` | `{ equipment, records, settings }` | 全量数据推送 |
| Server → Client | `sync:incremental` | `{ equipment: { created, updated, deleted }, records: { created, deleted }, settings? }` | 增量数据推送 |
| Server → Client | `equipment:created` | `Equipment` | 新装备通知 |
| Server → Client | `equipment:updated` | `Equipment` | 装备更新通知 |
| Server → Client | `equipment:deleted` | `{ id: string }` | 装备删除通知 |
| Server → Client | `record:created` | `OperationRecord` | 新记录通知 |
| Server → Client | `settings:updated` | `Settings` | 设置更新通知 |

---

## 4. 数据库 Schema

### 4.1 users 集合

```typescript
interface UserDocument {
  _id: ObjectId;                // MongoDB主键
  phone: string;                // 手机号（唯一索引）
  password: string;             // bcrypt加密密码
  name: string;                 // 用户姓名
  role: 'admin' | 'member';    // 角色
  wechatOpenId?: string;        // 微信OpenID（预留）
  wechatUnionId?: string;       // 微信UnionID（预留）
  avatar?: string;              // 头像URL
  refreshToken: string;         // 当前Refresh Token（用于单点踢出）
  lastLoginAt: Date;            // 最后登录时间
  createdAt: Date;
  updatedAt: Date;
}

// 索引
db.users.createIndex({ phone: 1 }, { unique: true });
db.users.createIndex({ wechatOpenId: 1 }, { sparse: true });
```

### 4.2 equipments 集合

```typescript
interface EquipmentDocument {
  _id: ObjectId;
  code: string;                 // 装备编号（唯一索引）
  name: string;                 // 装备名称
  brand: string;                // 品牌型号
  category: string;             // 装备类别
  location: string;             // 存放位置
  stock: number;                // 当前库存
  minStock: number;             // 最低库存预警
  status: string;               // 状态：正常/维修/报损
  weight: number;               // 重量KG
  volume: number;               // 体积
  packaging: string;            // 包装方式
  inDate: string;               // 入库日期
  inOperator: string;           // 入库人
  remark: string;               // 备注
  imageUrl: string;             // 图片文件路径（替代原base64）
  expiryDate: string;           // 过期日期
  createdBy: ObjectId;          // 创建人（关联users）
  createdAt: Date;
  updatedAt: Date;
}

// 索引
db.equipments.createIndex({ code: 1 }, { unique: true });
db.equipments.createIndex({ category: 1 });
db.equipments.createIndex({ status: 1 });
db.equipments.createIndex({ updatedAt: 1 });
db.equipments.createIndex({ name: 'text', code: 'text' }); // 全文搜索
```

### 4.3 records 集合

```typescript
interface RecordDocument {
  _id: ObjectId;
  type: 'in' | 'out' | 'damage' | 'batch_in' | 'batch_out';
  equipmentId: ObjectId;        // 关联装备
  equipmentName: string;        // 冗余存储（装备可能被删除）
  quantity: number;             // 操作数量
  operator: string;             // 操作人姓名
  operatorId?: ObjectId;        // 操作人ID（关联users，可选兼容旧数据）
  reason: string;               // 操作原因
  remark: string;               // 备注
  imageUrl: string;             // 操作图片路径
  timestamp: Date;              // 操作时间
  createdAt: Date;
}

// 索引
db.records.createIndex({ equipmentId: 1 });
db.records.createIndex({ type: 1 });
db.records.createIndex({ timestamp: -1 });
db.records.createIndex({ createdAt: 1 });
```

### 4.4 settings 集合

```typescript
interface SettingsDocument {
  _id: ObjectId;
  key: string;                  // 设置键（唯一索引），如 'warehouse_config'
  warehouseName: string;        // 仓库名称
  adminName: string;            // 管理员姓名
  alertThreshold: number;       // 预警阈值
  categories: string;           // 类别（逗号分隔）
  updatedBy?: ObjectId;         // 最后修改人
  createdAt: Date;
  updatedAt: Date;
}

// 索引
db.settings.createIndex({ key: 1 }, { unique: true });
```

### 4.5 files 集合

```typescript
interface FileDocument {
  _id: ObjectId;
  originalName: string;         // 原始文件名
  mimeType: string;             // MIME类型
  size: number;                 // 文件大小(bytes)
  path: string;                 // 存储路径
  uploadedBy: ObjectId;         // 上传人
  createdAt: Date;
}

// 索引
db.files.createIndex({ uploadedBy: 1 });
db.files.createIndex({ createdAt: -1 });
```

### 4.6 数据模型关系图

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +string phone
        +string password
        +string name
        +string role
        +string wechatOpenId?
        +string refreshToken
        +Date lastLoginAt
        +Date createdAt
        +Date updatedAt
    }

    class Equipment {
        +ObjectId _id
        +string code
        +string name
        +string brand
        +string category
        +string location
        +number stock
        +number minStock
        +string status
        +number weight
        +number volume
        +string packaging
        +string inDate
        +string inOperator
        +string remark
        +string imageUrl
        +string expiryDate
        +ObjectId createdBy
        +Date createdAt
        +Date updatedAt
    }

    class OperationRecord {
        +ObjectId _id
        +string type
        +ObjectId equipmentId
        +string equipmentName
        +number quantity
        +string operator
        +ObjectId operatorId?
        +string reason
        +string remark
        +string imageUrl
        +Date timestamp
        +Date createdAt
    }

    class Settings {
        +ObjectId _id
        +string key
        +string warehouseName
        +string adminName
        +number alertThreshold
        +string categories
        +ObjectId updatedBy?
        +Date createdAt
        +Date updatedAt
    }

    class File {
        +ObjectId _id
        +string originalName
        +string mimeType
        +number size
        +string path
        +ObjectId uploadedBy
        +Date createdAt
    }

    User "1" --> "*" Equipment : creates
    User "1" --> "*" OperationRecord : operates
    User "1" --> "*" File : uploads
    Equipment "1" --> "*" OperationRecord : has
    User "1" --> "1" Settings : updates
```

---

## 5. 实时同步流程

### 5.1 连接与全量同步

```mermaid
sequenceDiagram
    participant Client as 前端客户端
    participant Server as Socket.IO Server
    participant DB as MongoDB

    Client->>Server: 建立连接 (携带JWT token)
    Server->>Server: 验证token，获取userId
    Server-->>Client: 连接确认
    Client->>Server: join:warehouse { warehouseId }
    Server->>Server: socket.join(warehouseId)
    Client->>Server: sync:request { lastSyncTimestamp }
    
    alt 首次连接 (无lastSyncTimestamp)
        Server->>DB: 查询全部equipments
        Server->>DB: 查询全部records
        Server->>DB: 查询settings
        Server-->>Client: sync:full { equipment, records, settings }
    else 增量同步 (有lastSyncTimestamp)
        Server->>DB: 查询updatedAt > lastSyncTimestamp 的equipments
        Server->>DB: 查询createdAt > lastSyncTimestamp 的records
        Server-->>Client: sync:incremental { equipment: {created,updated,deleted}, records: {created,deleted}, settings? }
    end
```

### 5.2 数据变更广播

```mermaid
sequenceDiagram
    participant ClientA as 客户端A
    participant Server as Express + Socket.IO
    participant DB as MongoDB
    participant ClientB as 客户端B

    ClientA->>Server: POST /api/equipments (创建装备)
    Server->>Server: JWT认证中间件验证
    Server->>DB: 插入Equipment文档
    DB-->>Server: 返回新文档
    Server-->>ClientA: HTTP 201 { code:0, data: Equipment }
    Server->>Server: Socket.IO 广播到仓库房间
    Server-->>ClientB: equipment:created { Equipment }
    Server-->>ClientA: equipment:created { Equipment } (自己也收到确认)
```

### 5.3 断线重连

```mermaid
sequenceDiagram
    participant Client as 前端客户端
    participant Server as Socket.IO Server
    participant DB as MongoDB

    Client->>Server: 正常连接中...
    Note over Client,Server: 网络断开 ❌
    Client->>Client: Socket.IO自动重连中...
    Note over Client,Server: 网络恢复 ✅
    Client->>Server: 重新连接成功
    Client->>Server: sync:request { lastSyncTimestamp: "最后同步时间" }
    Server->>DB: 查询 lastSyncTimestamp 之后的变更
    DB-->>Server: 返回增量数据
    Server-->>Client: sync:incremental { 增量数据 }
    Client->>Client: 合并增量数据到本地状态
```

### 5.4 冲突处理（Last-Write-Wins）

```mermaid
sequenceDiagram
    participant ClientA as 客户端A
    participant Server as 后端服务
    participant ClientB as 客户端B

    Note over ClientA,ClientB: 两个客户端同时编辑同一装备
    ClientA->>Server: PUT /api/equipments/:id { stock: 10, updatedAt: T1 }
    Server->>Server: 更新成功， updatedAt = serverNow
    Server-->>ClientB: equipment:updated { stock: 10, updatedAt: serverNow }

    ClientB->>Server: PUT /api/equipments/:id { stock: 5, updatedAt: T0 }
    Note over Server: T0 < T1，但服务端以服务器时间为准<br/>Last-Write-Wins：后到的请求覆盖
    Server->>Server: 更新成功， updatedAt = serverNow2
    Server-->>ClientA: equipment:updated { stock: 5, updatedAt: serverNow2 }
    Server-->>ClientB: equipment:updated { stock: 5, updatedAt: serverNow2 }
```

> **说明**：服务端以服务器时间为updatedAt标准，不信任客户端传入的时间戳。后到达的写入操作胜出，客户端收到广播后用服务端数据覆盖本地。

---

## 6. 认证流程

### 6.1 注册/登录流程

```mermaid
sequenceDiagram
    participant Client as 前端
    participant Server as Express
    participant DB as MongoDB

    Note over Client,DB: === 注册流程 ===
    Client->>Server: POST /api/auth/register { phone, password, name }
    Server->>Server: 验证参数 + 检查手机号唯一性
    Server->>Server: bcrypt.hash(password, 10)
    Server->>DB: 插入User文档
    Server->>Server: 生成 accessToken (2h) + refreshToken (7d)
    Server->>DB: 更新 user.refreshToken
    Server-->>Client: { user, accessToken, refreshToken }

    Note over Client,DB: === 登录流程 ===
    Client->>Server: POST /api/auth/login { phone, password }
    Server->>DB: 查询User by phone
    Server->>Server: bcrypt.compare(password, hash)
    Server->>Server: 生成 accessToken + refreshToken
    Server->>DB: 更新 user.refreshToken + lastLoginAt
    Server-->>Client: { user, accessToken, refreshToken }
```

### 6.2 Token 刷新流程

```mermaid
sequenceDiagram
    participant Client as 前端
    participant MW as Auth中间件
    participant Server as Express
    participant DB as MongoDB

    Client->>MW: 请求携带过期accessToken
    MW->>MW: 验证失败 (401)
    MW-->>Client: 401 { code: 40101, message: "Token expired" }

    Client->>Server: POST /api/auth/refresh { refreshToken }
    Server->>DB: 查询User by refreshToken
    Server->>Server: 验证refreshToken未过期
    Server->>Server: 生成新 accessToken + refreshToken
    Server->>DB: 更新 user.refreshToken
    Server-->>Client: { accessToken, refreshToken }

    Client->>MW: 使用新accessToken重试原始请求
    MW->>MW: 验证通过 ✅
    MW-->>Server: 放行请求
```

### 6.3 微信OAuth2.0扫码登录（预留）

```mermaid
sequenceDiagram
    participant User as 用户
    participant Client as 前端
    participant WX as 微信开放平台
    participant Server as Express
    participant DB as MongoDB

    User->>Client: 点击微信登录
    Client->>WX: 跳转微信授权页 (appid + redirect_uri)
    User->>WX: 扫码确认
    WX-->>Client: 回调携带 code
    Client->>Server: POST /api/auth/wechat { code }
    Server->>WX: 换取access_token + openid
    WX-->>Server: { access_token, openid, unionid }
    Server->>DB: 查询User by wechatOpenId
    
    alt 已绑定账号
        Server->>Server: 生成JWT Token
        Server-->>Client: { user, accessToken, refreshToken }
    else 未绑定账号
        Server-->>Client: { code: 40401, message: "需要绑定手机号", data: { wechatOpenId } }
        Client->>Client: 展示手机号绑定页面
        Client->>Server: POST /api/auth/wechat/bind { wechatOpenId, phone, password }
        Server->>DB: 更新User.wechatOpenId
        Server-->>Client: { user, accessToken, refreshToken }
    end
```

### 6.4 JWT Token 结构

```typescript
// Access Token Payload
interface AccessTokenPayload {
  userId: string;       // MongoDB ObjectId 字符串
  role: string;         // 'admin' | 'member'
  iat: number;          // 签发时间
  exp: number;          // 过期时间 (2小时)
}

// Refresh Token Payload
interface RefreshTokenPayload {
  userId: string;
  tokenVersion: number; // 令牌版本号，用于批量失效
  iat: number;
  exp: number;          // 过期时间 (7天)
}
```

---

## 7. 文件目录结构

```
warehouse-sync/
├── client/                          # 前端项目（现有代码迁移至此）
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BottomNav.tsx
│   │   │   ├── EquipmentCard.tsx
│   │   │   └── ImageUpload.tsx
│   │   ├── hooks/
│   │   │   ├── useStore.ts          # 重构：接入API+Socket
│   │   │   ├── useSocket.ts         # 新增：Socket.IO连接管理
│   │   │   ├── useAuth.ts           # 新增：认证状态管理
│   │   │   └── uuid.ts
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Inventory.tsx
│   │   │   ├── Records.tsx
│   │   │   ├── Mine.tsx
│   │   │   ├── InboundForm.tsx
│   │   │   ├── OutboundForm.tsx
│   │   │   ├── DamageForm.tsx
│   │   │   ├── BatchInbound.tsx
│   │   │   ├── BatchOutbound.tsx
│   │   │   ├── AlertList.tsx
│   │   │   └── Login.tsx            # 新增：登录页
│   │   ├── services/
│   │   │   ├── api.ts               # 新增：Axios HTTP客户端
│   │   │   ├── auth.ts              # 新增：认证API
│   │   │   ├── equipment.ts         # 新增：装备API
│   │   │   ├── record.ts            # 新增：记录API
│   │   │   ├── settings.ts          # 新增：设置API
│   │   │   └── file.ts              # 新增：文件上传API
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── theme.ts
│   │   └── types.ts                 # 更新：增加后端数据类型
│   ├── index.html
│   ├── vite.config.ts               # 更新：添加proxy配置
│   ├── tsconfig.json
│   ├── tailwind.config.ts           # 如果存在
│   └── package.json
│
├── server/                          # 后端项目（新增）
│   ├── src/
│   │   ├── config/
│   │   │   └── index.ts             # 配置管理（环境变量）
│   │   ├── middleware/
│   │   │   ├── auth.ts              # JWT认证中间件
│   │   │   ├── errorHandler.ts      # 全局错误处理
│   │   │   └── validate.ts          # 请求参数校验
│   │   ├── models/
│   │   │   ├── User.ts              # Mongoose User模型
│   │   │   ├── Equipment.ts         # Mongoose Equipment模型
│   │   │   ├── Record.ts            # Mongoose Record模型
│   │   │   ├── Settings.ts          # Mongoose Settings模型
│   │   │   └── File.ts              # Mongoose File模型
│   │   ├── routes/
│   │   │   ├── index.ts             # 路由汇总
│   │   │   ├── auth.ts              # 认证路由
│   │   │   ├── equipment.ts         # 装备路由
│   │   │   ├── record.ts            # 记录路由
│   │   │   ├── settings.ts          # 设置路由
│   │   │   ├── file.ts              # 文件路由
│   │   │   └── data.ts              # 数据管理路由
│   │   ├── controllers/
│   │   │   ├── authController.ts    # 认证控制器
│   │   │   ├── equipmentController.ts
│   │   │   ├── recordController.ts
│   │   │   ├── settingsController.ts
│   │   │   ├── fileController.ts
│   │   │   └── dataController.ts
│   │   ├── services/
│   │   │   ├── authService.ts       # 认证业务逻辑
│   │   │   ├── equipmentService.ts  # 装备业务逻辑
│   │   │   ├── recordService.ts     # 记录业务逻辑
│   │   │   ├── settingsService.ts   # 设置业务逻辑
│   │   │   ├── fileService.ts       # 文件业务逻辑
│   │   │   ├── dataService.ts       # 数据导入导出
│   │   │   └── syncService.ts       # 实时同步服务
│   │   ├── socket/
│   │   │   ├── index.ts             # Socket.IO初始化
│   │   │   └── handlers.ts          # Socket事件处理
│   │   ├── utils/
│   │   │   ├── jwt.ts               # JWT工具函数
│   │   │   └── response.ts          # 统一响应格式
│   │   └── app.ts                   # Express应用入口
│   ├── uploads/                     # 文件上传目录
│   ├── tsconfig.json
│   └── package.json
│
├── docker/
│   ├── nginx/
│   │   └── default.conf             # Nginx配置
│   ├── Dockerfile.server            # 后端Dockerfile
│   └── Dockerfile.client            # 前端Dockerfile（构建阶段）
│
├── docker-compose.yml               # 一键编排
├── .env.example                     # 环境变量模板
├── .dockerignore
├── .gitignore
└── ARCHITECTURE.md                  # 本文档
```

---

## 8. Docker 部署方案

### 8.1 docker-compose.yml

```yaml
version: '3.8'

services:
  # MongoDB 数据库
  mongo:
    image: mongo:7-jammy
    container_name: warehouse-mongo
    restart: unless-stopped
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER:-warehouse}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASS:-warehouse2025}
      MONGO_INITDB_DATABASE: warehouse
    volumes:
      - mongo_data:/data/db
    networks:
      - warehouse-net

  # Node.js 后端服务
  server:
    build:
      context: .
      dockerfile: docker/Dockerfile.server
    container_name: warehouse-server
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      PORT: 3000
      MONGODB_URI: mongodb://${MONGO_USER:-warehouse}:${MONGO_PASS:-warehouse2025}@mongo:27017/warehouse?authSource=admin
      JWT_SECRET: ${JWT_SECRET:-change-me-in-production}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET:-change-me-refresh-in-production}
      UPLOAD_DIR: /app/uploads
    volumes:
      - upload_data:/app/uploads
    depends_on:
      - mongo
    networks:
      - warehouse-net

  # Nginx 反向代理 + 前端静态资源
  nginx:
    build:
      context: .
      dockerfile: docker/Dockerfile.client
    container_name: warehouse-nginx
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./docker/nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - server
    networks:
      - warehouse-net

volumes:
  mongo_data:
  upload_data:

networks:
  warehouse-net:
    driver: bridge
```

### 8.2 Nginx 配置 (docker/nginx/default.conf)

```nginx
server {
    listen 80;
    server_name _;

    # 前端静态资源
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理
    location /api/ {
        proxy_pass http://server:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 20M;
    }

    # Socket.IO WebSocket 代理
    location /socket.io/ {
        proxy_pass http://server:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 86400;
    }

    # 上传文件访问
    location /uploads/ {
        proxy_pass http://server:3000;
    }

    # Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;
    gzip_min_length 1000;
}
```

### 8.3 Dockerfile.server (docker/Dockerfile.server)

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --only=production
COPY server/tsconfig.json ./
COPY server/src ./src
RUN npm run build

# Production stage
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY server/package.json ./

RUN mkdir -p /app/uploads

EXPOSE 3000
CMD ["node", "dist/app.js"]
```

### 8.4 Dockerfile.client (docker/Dockerfile.client)

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 8.5 环境变量模板 (.env.example)

```env
# MongoDB
MONGO_USER=warehouse
MONGO_PASS=warehouse2025

# JWT
JWT_SECRET=your-jwt-secret-change-in-production
JWT_REFRESH_SECRET=your-jwt-refresh-secret-change-in-production

# WeChat OAuth (预留)
WECHAT_APP_ID=
WECHAT_APP_SECRET=
```

---

## 9. 依赖包列表

### 9.1 后端依赖 (server/package.json)

```
# 生产依赖
- express@^4.19.2: Web 框架
- socket.io@^4.7.5: WebSocket 实时通信
- mongoose@^8.4.0: MongoDB ODM
- jsonwebtoken@^9.0.2: JWT 生成与验证
- bcryptjs@^2.4.3: 密码加密
- multer@^1.4.5-lts.1: 文件上传
- cors@^2.8.5: 跨域资源共享
- helmet@^7.1.0: HTTP 安全头
- express-rate-limit@^7.2.0: API 限流
- dotenv@^16.4.5: 环境变量管理
- morgan@^1.10.0: HTTP 请求日志
- uuid@^9.0.1: UUID 生成
- dayjs@^1.11.11: 日期处理

# 开发依赖
- typescript@^5.4.5: TypeScript 编译器
- @types/express@^4.17.21: Express 类型定义
- @types/jsonwebtoken@^9.0.6: JWT 类型定义
- @types/bcryptjs@^2.4.6: bcrypt 类型定义
- @types/multer@^1.4.11: Multer 类型定义
- @types/cors@^2.8.17: CORS 类型定义
- @types/morgan@^1.9.9: Morgan 类型定义
- @types/uuid@^9.0.8: UUID 类型定义
- ts-node@^10.9.2: TypeScript 直接运行
- nodemon@^3.1.0: 开发热重载
```

### 9.2 前端新增依赖 (client/package.json)

```
# 新增生产依赖
- socket.io-client@^4.7.5: Socket.IO 客户端
- axios@^1.7.2: HTTP 客户端
- @types/socket.io-client@^3.0.0: Socket.IO 客户端类型（如需）
```

---

## 10. 任务分解

### 10.1 任务依赖图

```mermaid
graph TD
    T01[T01: 项目基础设施<br/>配置+目录+依赖]
    T02[T02: 后端核心服务<br/>数据模型+认证+CRUD+实时同步]
    T03[T03: 前端对接改造<br/>API层+Socket+认证+Store重构]
    T04[T04: Docker部署+集成调试<br/>Dockerfile+Nginx+docker-compose]
    T05[T05: 端到端测试验证<br/>功能测试+同步测试+部署验证]

    T02 --> T01
    T03 --> T01
    T04 --> T02
    T04 --> T03
    T05 --> T04
```

### 10.2 任务列表

| Task ID | Task Name | Source Files | Dependencies | Priority |
|---------|-----------|-------------|--------------|----------|
| T01 | 项目基础设施 | server/package.json, server/tsconfig.json, server/src/config/index.ts, server/src/app.ts, server/src/utils/response.ts, server/src/utils/jwt.ts, server/src/middleware/auth.ts, server/src/middleware/errorHandler.ts, server/src/middleware/validate.ts, client/vite.config.ts, client/src/services/api.ts, .env.example, .gitignore, .dockerignore | — | P0 |
| T02 | 后端核心服务 | server/src/models/*.ts (5个), server/src/routes/*.ts (7个), server/src/controllers/*.ts (6个), server/src/services/*.ts (7个), server/src/socket/*.ts (2个), server/uploads/ | T01 | P0 |
| T03 | 前端对接改造 | client/src/services/auth.ts, client/src/services/equipment.ts, client/src/services/record.ts, client/src/services/settings.ts, client/src/services/file.ts, client/src/hooks/useSocket.ts, client/src/hooks/useAuth.ts, client/src/hooks/useStore.ts, client/src/pages/Login.tsx, client/src/types.ts, client/src/App.tsx | T01 | P0 |
| T04 | Docker部署+集成 | docker/Dockerfile.server, docker/Dockerfile.client, docker/nginx/default.conf, docker-compose.yml | T02, T03 | P1 |
| T05 | 端到端测试验证 | 全部文件 | T04 | P2 |

### 10.3 共享知识（工程师须知）

```
- 所有API响应统一使用 { code: number, data: T | null, message: string } 格式
  - code=0 表示成功，非0表示失败
  - 常见错误码：40001(参数错误), 40101(Token过期), 40102(Token无效), 40301(无权限), 40401(资源不存在), 40901(冲突-如手机号已注册)
- 认证使用双Token机制：accessToken(2h) + refreshToken(7d)
- 所有日期字段在数据库存储为ISO 8601 UTC格式
- updatedAt以服务器时间为准，不信任客户端传入的时间戳
- Socket.IO namespace: /（默认），房间: warehouse:{warehouseId}
- 图片上传限制：最大20MB，仅允许 jpg/jpeg/png/webp
- 前端图片存储从base64改为文件URL，减少数据库存储压力
- MongoDB连接串格式: mongodb://user:pass@host:27017/dbname?authSource=admin
- 密码使用bcrypt加密，saltRounds=10
- 现有前端数据模型中 Equipment.image(base64) 改为 Equipment.imageUrl(string)
- 前端迁移：现有src/目录文件迁移到client/src/，但保持目录结构不变
- 微信登录接口 /api/auth/wechat 仅实现路由骨架，核心逻辑预留TODO
- 操作记录中 equipmentName 冗余存储，因为装备可能被删除但记录需保留
```

### 10.4 不确定事项

| # | 事项 | 当前假设 | 建议 |
|---|------|----------|------|
| 1 | 是否需要多仓库支持 | 当前设计为单仓库，预留warehouseId | 如需多仓库，需增加Warehouse集合和权限隔离 |
| 2 | 微信开放平台AppID | 配置为空，接口预留 | 需要申请微信开放平台账号后填入 |
| 3 | 文件存储方案 | 当前使用本地文件系统 + Multer | 生产环境可考虑OSS（阿里云/腾讯云） |
| 4 | 数据量级 | 假设单仓库装备 < 1万条 | 如数据量大，需增加分页和索引优化 |
| 5 | 并发写入频率 | 假设低并发（< 10人同时操作） | 高并发场景需考虑乐观锁或操作队列 |
| 6 | 是否需要操作日志审计 | 当前未设计审计日志 | 如需合规审计，可增加AuditLog集合 |
