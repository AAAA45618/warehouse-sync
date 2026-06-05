import { Router } from 'express';
import * as dataController from '../controllers/dataController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// 所有数据管理接口均需JWT认证
router.use(authMiddleware);

// GET /api/data/export
router.get('/export', dataController.exportData);

// POST /api/data/import
router.post('/import', dataController.importData);

export default router;
