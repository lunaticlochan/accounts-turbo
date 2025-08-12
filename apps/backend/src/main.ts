import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';
import { ApiKeyGuard } from './common/guards/api-key.guard';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AppLoggerService } from './common/services/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Security: Helmet for setting various HTTP headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false, // For Swagger UI
  }));

  // Performance: Enable gzip compression
  app.use(compression());

  // Initialize logger service
  const logger = new AppLoggerService();

  // Global request logging
  app.useGlobalInterceptors(new LoggingInterceptor(logger));
  
  // Get CORS origins from environment variables
  const corsOrigins = process.env.CORS_ORIGINS 
    ? process.env.CORS_ORIGINS.split(',').map(origin => origin.trim())
    : [
        'http://localhost:5173', // Local Vite development
        'http://127.0.0.1:5173', // Local Vite development alternate
        'http://localhost:8081', // Local Docker frontend
        'http://127.0.0.1:8081', // Local Docker frontend alternate
      ];

  // Add cloud deployment patterns
  const cloudPatterns = [
    /^https?:\/\/.*\.vercel\.app$/, // Vercel deployments
    /^https?:\/\/.*\.netlify\.app$/, // Netlify deployments
    /^https?:\/\/.*\.railway\.app$/, // Railway deployments
    /^https?:\/\/.*\.render\.com$/, // Render deployments
    /^https?:\/\/.*\.fly\.dev$/, // Fly.io deployments
    /^https?:\/\/.*\.herokuapp\.com$/, // Heroku deployments
  ];

  // Enable CORS for frontend communication
  app.enableCors({
    origin: [...corsOrigins, ...cloudPatterns],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
  });
  
  // Global validation pipe with enhanced security
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true, // Reject requests with extra properties
    disableErrorMessages: process.env.NODE_ENV === 'production', // Hide validation details in production
  }));

  // Global API Key protection for all endpoints
  app.useGlobalGuards(new ApiKeyGuard(logger));

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Accounts Tracker API')
    .setDescription('API for managing expenses, income, debts, and chit funds')
    .setVersion('1.0')
    .addApiKey(
      {
        type: 'apiKey',
        name: 'x-api-key',
        in: 'header',
        description: 'Enter your API key'
      },
      'API_KEY',
    )
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
  
  console.log(`🚀 Application is running on: http://localhost:${process.env.PORT ?? 3000}`);
  console.log(`📖 Swagger documentation: http://localhost:${process.env.PORT ?? 3000}/api`);
  console.log(`🔑 API Key: ${process.env.API_KEY ? 'Configured' : 'Missing'}`);
  console.log(`💾 Database: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_DATABASE}`);
}

bootstrap();
