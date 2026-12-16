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

// Register global process error handlers before app bootstrap
registerUnhandledRejectionHandler();
registerUncaughtExceptionHandler();

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  // Trust proxy (Render/Vercel/Neon) - use X-Forwarded-For for real client IP
  app.enableCors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : ['http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    credentials: true,
  });

  // Security headers via Helmet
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
    })
  );

  // Compression for all responses (gzip/deflate)
  app.use(compression());

  // Request logging
  app.use(new RequestLoggerMiddleware().use.bind(new RequestLoggerMiddleware()));

  // Cookie parser (runs first so token cookie can be injected into Authorization header)
  app.use(new CookieParserMiddleware().use.bind(new CookieParserMiddleware()));

  // Rate limiting for all endpoints
  app.use(new RateLimitMiddleware().use.bind(new RateLimitMiddleware()));

  // CSRF protection for state-changing methods (EXEMPT /auth/* - auth has rate limiting + credentials)
  app.use((req, res, next) => {
    if (req.path.startsWith('/auth')) {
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
    })
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');
  console.log(`Backend listening on http://0.0.0.0:${port}`);
}

// Graceful shutdown handling
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

bootstrap();
