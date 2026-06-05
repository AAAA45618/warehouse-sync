import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { verifyAccessToken } from '../utils/jwt.js';
import { registerHandlers } from './handlers.js';

/**
 * 初始化 Socket.IO 服务
 */
export function initSocketIO(httpServer: HTTPServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // 连接认证中间件
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('认证失败：未提供令牌'));
    }

    try {
      const decoded = verifyAccessToken(token);
      socket.data.userId = decoded.userId;
      socket.data.role = decoded.role;
      next();
    } catch (err: any) {
      return next(new Error('认证失败：令牌无效或已过期'));
    }
  });

  // 注册事件处理
  io.on('connection', (socket) => {
    console.log(`[Socket] 客户端连接: ${socket.id}, userId: ${socket.data.userId}`);
    registerHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      console.log(`[Socket] 客户端断开: ${socket.id}, 原因: ${reason}`);
    });
  });

  return io;
}
