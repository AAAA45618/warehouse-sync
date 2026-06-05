import { Router } from 'express';
import authRoutes from './auth.js';
import equipmentRoutes from './equipment.js';
import recordRoutes from './record.js';
import settingsRoutes from './settings.js';
import fileRoutes from './file.js';
import dataRoutes from './data.js';

const router = Router();

// 认证接口（部分不需要JWT）
router.use('/auth', authRoutes);

// 以下接口均需要JWT认证（各路由内部已添加authMiddleware）
router.use('/equipments', equipmentRoutes);
router.use('/records', recordRoutes);
router.use('/settings', settingsRoutes);
router.use('/files', fileRoutes);
router.use('/data', dataRoutes);

export default router;
