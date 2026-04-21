import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from '../src/app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { Express, Request, Response } from 'express';

const server: Express = express();
let app: Express | null = null;

async function bootstrap(): Promise<Express> {
  if (app) return app;

  const nestApp = await NestFactory.create(
    AppModule,
    new ExpressAdapter(server),
  );

  nestApp.enableCors({
    credentials: true,
    origin: (requestOrigin, callback) => {
      const allowedOrigins = [
        'http://localhost:1420', // Tauri etc_admin (dev)
        'http://127.0.0.1:1420',
        'http://tauri.localhost', // Tauri etc_admin (build)
        'http://localhost:8081', // ancien front web / Expo web
        'http://127.0.0.1:8081',
        'http://localhost:5173', // Vite dev etc_admin
        'http://127.0.0.1:5173',
        'http://localhost:4173', // Vite preview etc_admin
        'http://127.0.0.1:4173',
      ];

      if (!requestOrigin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(requestOrigin)) {
        return callback(null, true);
      }

      return callback(new Error(`Origin ${requestOrigin} not allowed by CORS`));
    },
  });

  nestApp.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  nestApp.setGlobalPrefix('api');

  const config = new DocumentBuilder()
    .setTitle('API EMERGENCE TRADING COMPANY')
    .setDescription('Documentation sur api emergence trading company')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentification')
    .addTag('Users', 'Utilisateurs')
    .addTag('Orders', 'Commandes')
    .addTag('projets', 'Projets')
    .addTag('Customers', 'Clients')
    .addTag('Missions', 'Création et gestion des missions de livraison')
    .addTag('Véhicules', 'Véhicules')
    .addTag('Chauffeurs', 'Chauffeurs')
    .addTag('pieces', 'Pièces')
    .addTag('Driver incidents', 'Incidents route (chauffeur)')
    .addTag('Driver docs', 'Documents mission (chauffeur → admin)')
    .build();

  const document = SwaggerModule.createDocument(nestApp, config);

  SwaggerModule.setup('api-docs', nestApp, document, {
    customSiteTitle: 'ETC API Documentation',
    customCssUrl: 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css',
    customJs: [
      'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js',
      'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-standalone-preset.js',
    ],
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await nestApp.init();

  app = server;
  return app;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const app = await bootstrap();
  app(req, res);
}