import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import * as fileController from '../controllers/fileController.js';
import { authMiddleware } from '../middleware/auth.js';
import { config } from '../config/index.js';
import { generateFileName, ensureUploadDir } from '../services/fileService.js';

// 确保上传目录存在
ensureUploadDir();

// 配置 Multer 磁盘存储
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, config.uploadDir);
  },
  filename: (_req, file, cb) => {
    const fileName = generateFileName(file.originalname);
    cb(null, fileName);
  },
});

// 文件过滤器：仅允许 jpg/jpeg/png/webp
const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('仅支持 JPG/JPEG/PNG/WEBP 格式的图片'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.maxFileSize, // 20MB
  },
});

const router = Router();

// 所有文件接口均需JWT认证
router.use(authMiddleware);

// POST /api/files/upload
router.post('/upload', upload.single('file'), fileController.uploadFile);

// GET /api/files/:id
router.get('/:id', fileController.getFile);

export default router;
