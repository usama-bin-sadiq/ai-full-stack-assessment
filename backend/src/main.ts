import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { CsrfMiddleware } from './common/middleware/csrf.middleware';
import { RateLimitMiddleware } from './common/middleware/rate-limit.middleware';
import { CookieParserMiddleware } from './common/middleware/cookie-parser.middleware';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import {
  registerUnhandledRejectionHandler,
  registerUncaughtExceptionHandler,
} from './common/handlers/unhandled-rejection.handler';
import compression from 'compression';
import helmet from 'helmet';

registerUnhandledRejectionHandler();
registerUncaughtExceptionHandler();

async function createApp() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : ['http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    credentials: true,
  });

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: [
            "'self'",
            'http://localhost:3000',
            'http://localhost:3001',
            'https://generativelanguage.googleapis.com',
            ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : []),
          ],
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );

  app.use(compression());
  app.use(new RequestLoggerMiddleware().use.bind(new RequestLoggerMiddleware()));
  app.use(new CookieParserMiddleware().use.bind(new CookieParserMiddleware()));
  app.use(new RateLimitMiddleware().use.bind(new RateLimitMiddleware()));

  app.use((req: any, res: any, next: any) => {
    if (req.path.startsWith('/api/auth') || req.path.startsWith('/auth')) {
      return next();
    }
    return new CsrfMiddleware().use(req, res, next);
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  return app;
}

let cachedServer: any;

async function bootstrap() {
  const app = await createApp();
  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');
  console.log(`Backend listening on http://0.0.0.0:${port}`);
}

process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Vercel serverless handler
export default async function handler(req: any, res: any) {
  if (!cachedServer) {
    const app = await createApp();
    await app.init();
    cachedServer = app.getHttpAdapter().getInstance();
  }
  return cachedServer(req, res);
}

// Local/dev startup
if (!process.env.VERCEL) {
  bootstrap();
}
