import { Request, Response } from 'express';
import * as dataService from '../services/dataService.js';
import { success, error } from '../utils/response.js';

/**
 * GET /api/data/export
 */
export async function exportData(req: Request, res: Response): Promise<void> {
  try {
    const data = await dataService.exportData();
    success(res, data);
  } catch (err: any) {
    error(res, 50001, err.message);
  }
}

/**
 * POST /api/data/import
 */
export async function importData(req: Request, res: Response): Promise<void> {
  try {
    const { equipment, records, settings } = req.body;
    const result = await dataService.importData(equipment, records, settings);
    success(res, result);
  } catch (err: any) {
    error(res, 50001, err.message);
  }
}
