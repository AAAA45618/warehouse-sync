import { Router } from 'express';
import * as equipmentController from '../controllers/equipmentController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// 所有装备接口均需JWT认证
router.use(authMiddleware);

// GET /api/equipments
router.get('/', equipmentController.listEquipments);

// POST /api/equipments
router.post('/', equipmentController.createEquipment);

// POST /api/equipments/batch-inbound (必须放在 /:id 之前)
router.post('/batch-inbound', equipmentController.batchInbound);

// POST /api/equipments/batch-outbound (必须放在 /:id 之前)
router.post('/batch-outbound', equipmentController.batchOutbound);

// GET /api/equipments/:id
router.get('/:id', equipmentController.getEquipment);

// PUT /api/equipments/:id
router.put('/:id', equipmentController.updateEquipment);

// DELETE /api/equipments/:id
router.delete('/:id', equipmentController.deleteEquipment);

// POST /api/equipments/:id/outbound
router.post('/:id/outbound', equipmentController.outboundEquipment);

// POST /api/equipments/:id/damage
router.post('/:id/damage', equipmentController.damageEquipment);

export default router;
