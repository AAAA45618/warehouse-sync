import { Request, Response } from 'express';
import * as settingsService from '../services/settingsService.js';
import { success, error } from '../utils/response.js';

/**
 * GET /api/settings
 */
export async function getSettings(req: Request, res: Response): Promise<void> {
  try {
    const settings = await settingsService.getSettings();
    success(res, settings);
  } catch (err: any) {
    error(res, 50001, err.message);
  }
}

/**
 * PUT /api/settings
 */
export async function updateSettings(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const settings = await settingsService.updateSettings(req.body, userId);
    success(res, settings);
  } catch (err: any) {
    error(res, 40001, err.message);
  }
}
