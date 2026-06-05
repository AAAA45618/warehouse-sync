import { Router } from 'express';
import * as settingsController from '../controllers/settingsController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// 所有设置接口均需JWT认证
router.use(authMiddleware);

// GET /api/settings
router.get('/', settingsController.getSettings);

// PUT /api/settings
router.put('/', settingsController.updateSettings);

export default router;
