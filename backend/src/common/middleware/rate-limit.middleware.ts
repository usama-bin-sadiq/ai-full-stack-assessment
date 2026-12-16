import { Injectable, NestMiddleware, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const clients = new Map<string, RateLimitEntry>();

const LIMITS: Record<string, { max: number; windowMs: number }> = {
  '/auth': { max: 10, windowMs: 60 * 1000 },
  '/generations': { max: 30, windowMs: 60 * 1000 },
  '/users': { max: 20, windowMs: 60 * 1000 },
};

function getClientId(req: Request): string {
  // Use X-Forwarded-For when behind proxy (trust proxy enabled)
  const forwardedFor = req.headers['x-forwarded-for'] as string | undefined;
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  return req.ip || req.connection?.remoteAddress || 'unknown';
}

function getLimit(path: string) {
  for (const [pattern, limit] of Object.entries(LIMITS)) {
    if (path.startsWith(pattern)) {
      return limit;
    }
  }
  return { max: 100, windowMs: 60 * 1000 };
}

function cleanup() {
  const now = Date.now();
  for (const [id, entry] of clients.entries()) {
    if (now > entry.resetTime) {
      clients.delete(id);
    }
  }
}

setInterval(cleanup, 60 * 1000);

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const clientId = getClientId(req);
    const now = Date.now();
    const limit = getLimit(req.path);
    const key = `${clientId}:${req.path.split('/')[1]}`;
    const entry = clients.get(key);

    if (!entry || now > entry.resetTime) {
      clients.set(key, { count: 1, resetTime: now + limit.windowMs });
      res.setHeader('X-RateLimit-Limit', limit.max.toString());
      res.setHeader('X-RateLimit-Remaining', (limit.max - 1).toString());
      res.setHeader('X-RateLimit-Reset', Math.ceil((now + limit.windowMs) / 1000).toString());
      return next();
    }

    entry.count++;
    const remaining = Math.max(0, limit.max - entry.count);
    res.setHeader('X-RateLimit-Limit', limit.max.toString());
    res.setHeader('X-RateLimit-Remaining', remaining.toString());
    res.setHeader('X-RateLimit-Reset', Math.ceil(entry.resetTime / 1000).toString());

    if (entry.count > limit.max) {
      throw new HttpException(
        'Too many requests. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS
      );
    }

    next();
  }
}
