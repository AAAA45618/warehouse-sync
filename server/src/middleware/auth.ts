import { Request, Response, NextFunction } from 'express';

// 扩展 Express Request 类型
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: string;
      };
    }
  }
}

/**
 * 认证中间件（免登录模式）
 * 直接放行，注入默认用户信息
 */
export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  req.user = {
    userId: 'default',
    role: 'admin',
  };
  next();
}
