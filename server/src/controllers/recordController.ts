import { Request, Response } from 'express';
import * as recordService from '../services/recordService.js';
import { success, error } from '../utils/response.js';

/**
 * GET /api/records
 */
export async function listRecords(req: Request, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 20;
  const type = req.query.type as string | undefined;
  const equipmentId = req.query.equipmentId as string | undefined;

  const result = await recordService.listRecords(page, pageSize, type, equipmentId);
  success(res, result);
}

/**
 * POST /api/records
 */
export async function createRecord(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const record = await recordService.createRecord(req.body, userId);
    success(res, record);
  } catch (err: any) {
    error(res, 40001, err.message);
  }
}

/**
 * DELETE /api/records — 清空所有记录
 */
export async function clearRecords(req: Request, res: Response): Promise<void> {
  const result = await recordService.clearAllRecords();
  success(res, result);
}
