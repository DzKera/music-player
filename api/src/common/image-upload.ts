import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';

export const imageUpload = () => ({
  storage: diskStorage({
    destination: './uploads',
    filename: (
      _req: any,
      file: Express.Multer.File,
      cb: (e: Error | null, name: string) => void,
    ) => cb(null, randomUUID() + extname(file.originalname)),
  }),
  fileFilter: (
    _req: any,
    file: Express.Multer.File,
    cb: (e: Error | null, ok: boolean) => void,
  ) =>
    file.mimetype.startsWith('image/')
      ? cb(null, true)
      : cb(
          new BadRequestException('Можно загружать только изображения'),
          false,
        ),
  limits: { fileSize: 5 * 1024 * 1024 },
});
