import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { config } from '../config.js';
import { AppError } from '../errors.js';

const ALLOWED_MIMES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => {
    const ext = ALLOWED_MIMES[file.mimetype] || '.jpg';
    cb(null, randomUUID() + ext);
  }
});

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIMES[file.mimetype]) {
    cb(new AppError(400, 'VALIDATION', 'Недопустимый тип файла'));
  } else {
    cb(null, true);
  }
};

const limits = { fileSize: config.maxPhotoMb * 1024 * 1024 };
const upload = multer({ storage, fileFilter, limits });

export const uploadRoomPhoto = upload.single('photo');