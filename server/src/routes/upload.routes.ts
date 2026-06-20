import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const dir = path.resolve('uploads');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, dir),
  filename: (_req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname)),
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('仅支持图片文件'));
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

const r = Router();
r.post('/', upload.single('file'), (req, res) => {
  if (!req.file) { res.status(400).json({ success: false, message: '请选择文件' }); return; }
  res.json({ success: true, data: { url: `/uploads/${req.file.filename}` } });
});

export default r;
