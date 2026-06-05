import { Request, Response } from 'express';
import path from 'path';
import * as fileService from '../services/fileService.js';
import { success, error } from '../utils/response.js';
import { config } from '../config/index.js';

/**
 * POST /api/files/upload
 */
export async function uploadFile(req: Request, res: Response): Promise<void> {
  try {
    const file = req.file as Express.Multer.File | undefined;
    if (!file) {
      error(res, 40001, '请上传文件');
      return;
    }

    const userId = req.user!.userId;

    // 保存文件记录到数据库
    const fileDoc = await fileService.saveFileRecord(
      file.originalname,
      file.mimetype,
      file.size,
      file.filename,
      userId
    );

    // 返回文件URL和ID
    const fileUrl = `/api/files/${fileDoc._id}`;
    success(res, { url: fileUrl, fileId: fileDoc._id.toString() });
  } catch (err: any) {
    error(res, 50001, err.message);
  }
}

/**
 * GET /api/files/:id — 返回图片二进制流
 */
export async function getFile(req: Request, res: Response): Promise<void> {
  try {
    const fileDoc = await fileService.getFileById(req.params.id);
    if (!fileDoc) {
      error(res, 40401, '文件不存在');
      return;
    }

    const filePath = path.join(config.uploadDir, fileDoc.path);
    res.setHeader('Content-Type', fileDoc.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(fileDoc.originalName)}"`);
    res.sendFile(filePath, (err) => {
      if (err) {
        error(res, 40401, '文件不存在');
      }
    });
  } catch (err: any) {
    error(res, 40401, err.message);
  }
}
