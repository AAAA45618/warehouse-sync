import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import mongoose from 'mongoose';

import { config } from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import { initSocketIO } from './socket/index.js';
import { initSyncService } from './services/syncService.js';
import { ensureUploadDir } from './services/fileService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// mongodb-memory-server 实例（仅开发模式使用）
let mongoMemoryServer: any = null;

/**
 * 启动应用
 */
async function bootstrap(): Promise<void> {
  // 确保上传目录存在
  ensureUploadDir();

  // 创建 Express 应用
  const app = express();

  // 基础中间件 — 允许任意来源跨域（移动端 App 使用 capacitor:// 或 file:// 协议）
  app.use(cors({
    origin: true,
    credentials: true,
  }));
  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(morgan('dev'));
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true }));

  // API 限流
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15分钟
    max: 1000, // 每IP最多1000请求
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      code: 42901,
      data: null,
      message: '请求过于频繁，请稍后再试',
    },
  });
  app.use('/api/', limiter);

  // 静态文件服务（上传目录）
  app.use('/uploads', express.static(config.uploadDir));

  // API 路由
  app.use('/api', routes);

  // 健康检查
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 全局错误处理中间件（放在最后）
  app.use(errorHandler);

  // 创建 HTTP Server
  const server = http.createServer(app);

  // 初始化 Socket.IO
  const io = initSocketIO(server);
  initSyncService(io);

  // 连接 MongoDB（开发模式自动启动内存 MongoDB）
  let mongoUri = config.mongoUri;
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev && !process.env.MONGODB_URI) {
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoMemoryServer = await MongoMemoryServer.create();
      mongoUri = mongoMemoryServer.getUri();
      console.log('[MongoDB] 内存模式启动（mongodb-memory-server）');
    } catch (err) {
      console.warn('[MongoDB] mongodb-memory-server 不可用，尝试连接本地 MongoDB...');
    }
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('[MongoDB] 连接成功:', mongoUri);
  } catch (err) {
    console.error('[MongoDB] 连接失败:', err);
    process.exit(1);
  }

  // 启动 HTTP 服务
  server.listen(config.port, () => {
    console.log(`[Server] 服务启动成功，端口: ${config.port}`);
    console.log(`[Server] 环境: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[Server] 上传目录: ${config.uploadDir}`);
  });

  // 优雅关闭
  const gracefulShutdown = () => {
    console.log('[Server] 正在关闭...');
    server.close(async () => {
      await mongoose.connection.close();
      if (mongoMemoryServer) {
        await mongoMemoryServer.stop();
        console.log('[MongoDB] 内存实例已停止');
      }
      console.log('[Server] 服务已关闭');
      process.exit(0);
    });
  };

  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);
}

bootstrap().catch((err) => {
  console.error('[Server] 启动失败:', err);
  process.exit(1);
});
