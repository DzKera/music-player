import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import type { Request, Response, NextFunction } from 'express';

import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });

  app.setGlobalPrefix('api');

  const allowedOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:3000';

  app.enableCors({
    origin: allowedOrigin,
    credentials: true,
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    const methods = ['POST', 'PUT', 'PATCH', 'DELETE'];
    const origin = req.headers.origin;

    if (methods.includes(req.method) && origin && origin !== allowedOrigin) {
      return res.status(403).json({
        statusCode: 403,
        message: 'Origin запрещён',
      });
    }

    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/api/uploads/',
  });

  await app.listen(process.env.PORT ?? 8000);
}

bootstrap();
