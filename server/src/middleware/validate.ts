import { Request, Response, NextFunction } from 'express';
import { error } from '../utils/response.js';

/**
 * 简单参数校验中间件
 * 用法: validate(['phone', 'password']) — 检查请求体中是否包含指定字段
 */
export function validate(requiredFields: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const missing: string[] = [];

    for (const field of requiredFields) {
      const value = req.body[field];
      if (value === undefined || value === null || value === '') {
        missing.push(field);
      }
    }

    if (missing.length > 0) {
      error(res, 40001, `缺少必填字段: ${missing.join(', ')}`);
      return;
    }

    next();
  };
}
