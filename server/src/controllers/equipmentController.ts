import { Request, Response } from 'express';
import * as equipmentService from '../services/equipmentService.js';
import { success, error } from '../utils/response.js';

/**
 * GET /api/equipments
 */
export async function listEquipments(req: Request, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 20;
  const category = req.query.category as string | undefined;
  const status = req.query.status as string | undefined;
  const keyword = req.query.keyword as string | undefined;

  const result = await equipmentService.listEquipments(page, pageSize, category, status, keyword);
  success(res, result);
}

/**
 * GET /api/equipments/:id
 */
export async function getEquipment(req: Request, res: Response): Promise<void> {
  try {
    const equipment = await equipmentService.getEquipment(req.params.id);
    success(res, equipment);
  } catch (err: any) {
    error(res, 40401, err.message);
  }
}

/**
 * POST /api/equipments
 */
export async function createEquipment(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const equipment = await equipmentService.createEquipment(req.body, userId);
    success(res, equipment);
  } catch (err: any) {
    if (err.code === 40401) {
      error(res, 40401, err.message);
      return;
    }
    throw err;
  }
}

/**
 * PUT /api/equipments/:id
 */
export async function updateEquipment(req: Request, res: Response): Promise<void> {
  try {
    const equipment = await equipmentService.updateEquipment(req.params.id, req.body);
    success(res, equipment);
  } catch (err: any) {
    error(res, 40401, err.message);
  }
}

/**
 * DELETE /api/equipments/:id
 */
export async function deleteEquipment(req: Request, res: Response): Promise<void> {
  try {
    const result = await equipmentService.deleteEquipment(req.params.id);
    success(res, result);
  } catch (err: any) {
    error(res, 40401, err.message);
  }
}

/**
 * POST /api/equipments/batch-inbound
 */
export async function batchInbound(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      error(res, 40001, 'items 不能为空');
      return;
    }
    const result = await equipmentService.batchInbound(items, userId);
    success(res, result);
  } catch (err: any) {
    if (err.code === 40401) {
      error(res, 40401, err.message);
      return;
    }
    throw err;
  }
}

/**
 * POST /api/equipments/batch-outbound
 */
export async function batchOutbound(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      error(res, 40001, 'items 不能为空');
      return;
    }
    const result = await equipmentService.batchOutbound(items, userId);
    success(res, result);
  } catch (err: any) {
    if (err.code === 40401) {
      error(res, 40401, err.message);
      return;
    }
    throw err;
  }
}

/**
 * POST /api/equipments/:id/outbound
 */
export async function outboundEquipment(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const record = await equipmentService.outboundEquipment(req.params.id, req.body, userId);
    success(res, record);
  } catch (err: any) {
    error(res, 40401, err.message);
  }
}

/**
 * POST /api/equipments/:id/damage
 */
export async function damageEquipment(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const record = await equipmentService.damageEquipment(req.params.id, req.body, userId);
    success(res, record);
  } catch (err: any) {
    error(res, 40401, err.message);
  }
}
