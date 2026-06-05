import { Request, Response, NextFunction } from 'express';

/**
 * 全局错误处理中间件
 */
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction): void {
  console.error('[Error]', err);

  // Mongoose 验证错误
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e: any) => e.message);
    res.status(400).json({
      code: 40001,
      data: null,
      message: messages.join('; '),
    });
    return;
  }

  // Mongoose CastError（无效 ObjectId）
  if (err.name === 'CastError') {
    res.status(400).json({
      code: 40001,
      data: null,
      message: '无效的资源ID',
    });
    return;
  }

  // Mongoose 唯一索引冲突
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue).join(', ');
    res.status(409).json({
      code: 40901,
      data: null,
      message: `${field} 已存在`,
    });
    return;
  }

  // Multer 文件大小超限
  if (err.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({
      code: 40001,
      data: null,
      message: '文件大小超过限制（最大20MB）',
    });
    return;
  }

  // 默认服务器错误
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    code: statusCode * 100 + 1,
    data: null,
    message: err.message || '服务器内部错误',
  });
}
