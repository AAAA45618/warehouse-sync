import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/register — 无需认证
router.post('/register', validate(['phone', 'password', 'name']), authController.register);

// POST /api/auth/login — 无需认证
router.post('/login', validate(['phone', 'password']), authController.login);

// POST /api/auth/wechat — 预留接口，无需认证
router.post('/wechat', authController.wechatLogin);

// POST /api/auth/refresh — 无需认证（使用refreshToken本身验证）
router.post('/refresh', validate(['refreshToken']), authController.refresh);

// GET /api/auth/me — 需要JWT认证
router.get('/me', authMiddleware, authController.me);

export default router;
