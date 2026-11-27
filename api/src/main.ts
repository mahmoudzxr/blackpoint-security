import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as express from 'express';
import helmet from 'helmet';
import { join } from 'path';

const apiRoot =
  process.env.API_ROOT ||
  (__dirname.includes('dist')
    ? join(__dirname, '..', '..')
    : join(__dirname, '..'));
process.env.API_ROOT = apiRoot;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const configuredOrigins =
    process.env.CORS_ORIGINS?.split(',').map((o) => o.trim()).filter(Boolean) || [];
  const allowedOrigins = Array.from(
    new Set([
      ...configuredOrigins,
      'https://blackpointsec.com',
      'https://www.blackpointsec.com',
      'https://adminportal.blackpointsec.com',
      'https://admin.blackpointsec.com',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3003',
    ]),
  );

  app.enableCors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.blackpointsec.com')
      ) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use('/uploads', express.static(join(apiRoot, 'uploads')));
  app.use('/uploads', express.static(join(apiRoot, 'public', 'uploads')));
  app.use(
    '/uploads',
    express.static(join(apiRoot, '..', '..', 'public', 'uploads')),
  );
  const port = process.env.PORT || 5000;
  await app.listen(port);
  console.log(`NestJS REST API running on http://localhost:${port}/v1`);
}
bootstrap();
