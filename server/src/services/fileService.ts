import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import { FileModel, IFileDocument } from '../models/File.js';
import { config } from '../config/index.js';

/**
 * 保存文件记录到数据库
 */
export async function saveFileRecord(
  originalName: string,
  mimeType: string,
  size: number,
  filePath: string,
  userId: string
): Promise<IFileDocument> {
  const fileDoc = await FileModel.create({
    originalName,
    mimeType,
    size,
    path: filePath,
    uploadedBy: userId,
  });
  return fileDoc;
}

/**
 * 生成上传文件名：日期-uuid.ext
 */
export function generateFileName(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  const dateStr = dayjs().format('YYYYMMDD');
  const uuid = uuidv4().split('-').join('');
  return `${dateStr}-${uuid}${ext}`;
}

/**
 * 确保上传目录存在
 */
export function ensureUploadDir(): void {
  if (!fs.existsSync(config.uploadDir)) {
    fs.mkdirSync(config.uploadDir, { recursive: true });
  }
}

/**
 * 获取文件信息
 */
export async function getFileById(id: string): Promise<IFileDocument | null> {
  return FileModel.findById(id);
}

/**
 * 读取文件二进制数据
 */
export function readFileBuffer(filePath: string): Buffer {
  const absolutePath = path.isAbsolute(filePath) ? filePath : path.join(config.uploadDir, path.basename(filePath));
  return fs.readFileSync(absolutePath);
}
