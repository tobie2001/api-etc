import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { Express } from 'express';

// Pour Vercel serverless
export const server: Express = express();

async function bootstrap(): Promise<Express> {
  const expressApp: Express = process.env.VERCEL ? server : express();
  
  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
  );

  app.enableCors({
    credentials: true,
    origin: (requestOrigin, callback) => {
      const allowedOrigins = [
        'http://localhost:1420', // Tauri frontend etc_(dev)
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

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.setGlobalPrefix('api');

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

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api-docs', app, document, {
    customSiteTitle: 'ETC API Documentation',
    customCssUrl: 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css',
    customJs: [
      'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js',
      'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-standalone-preset.js',
    ],
  });

  await app.init();

  const port = process.env.PORT || 3000;
  
  if (!process.env.VERCEL) {
    await app.listen(port, '0.0.0.0');
    console.log(`🚀 API démarrée sur le port ${port}`);
    console.log(`📚 Documentation Swagger: /api-docs`);
    console.log(`🔗 Endpoints API: /api/*`);
  }

  return expressApp;
}

if (!process.env.VERCEL) {
  bootstrap();
}

export default bootstrap;