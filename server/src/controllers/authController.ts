import { Request, Response } from 'express';
import * as authService from '../services/authService.js';
import { success, error } from '../utils/response.js';

/**
 * POST /api/auth/register
 */
export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { phone, password, name } = req.body;
    const result = await authService.register(phone, password, name);
    success(res, result);
  } catch (err: any) {
    if (err.code === 40901) {
      error(res, 40901, err.message);
      return;
    }
    throw err;
  }
}

/**
 * POST /api/auth/login
 */
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { phone, password } = req.body;
    const result = await authService.login(phone, password);
    success(res, result);
  } catch (err: any) {
    error(res, 40101, err.message);
  }
}

/**
 * POST /api/auth/wechat — 预留接口
 */
export async function wechatLogin(req: Request, res: Response): Promise<void> {
  res.status(501).json({
    code: 50101,
    data: null,
    message: '微信登录功能暂未实现',
  });
}

/**
 * POST /api/auth/refresh
 */
export async function refresh(req: Request, res: Response): Promise<void> {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      error(res, 40001, '缺少 refreshToken');
      return;
    }
    const result = await authService.refresh(refreshToken);
    success(res, result);
  } catch (err: any) {
    error(res, 40102, err.message);
  }
}

/**
 * GET /api/auth/me
 */
export async function me(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const user = await authService.getMe(userId);
    success(res, user);
  } catch (err: any) {
    error(res, 40401, err.message);
  }
}
