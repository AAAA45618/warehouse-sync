import { Response } from 'express';

/**
 * 统一成功响应格式
 */
export function success<T>(res: Response<T>, data: T, message: string = 'success'): Response {
  return res.json({
    code: 0,
    data,
    message,
  } as any);
}

/**
 * 统一错误响应格式
 */
export function error(res: Response, code: number, message: string): Response {
  return res.json({
    code,
    data: null,
    message,
  } as any);
}
