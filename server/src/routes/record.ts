import { Router } from 'express';
import * as recordController from '../controllers/recordController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// 所有记录接口均需JWT认证
router.use(authMiddleware);

// GET /api/records
router.get('/', recordController.listRecords);

// POST /api/records
router.post('/', recordController.createRecord);

// DELETE /api/records — 清空所有
router.delete('/', recordController.clearRecords);

export default router;
