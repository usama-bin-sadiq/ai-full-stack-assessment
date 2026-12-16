import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    const requestId = (req.headers['x-request-id'] as string) || randomUUID();
    (req as any).requestId = requestId;
    res.setHeader('x-request-id', requestId);

    const { method, originalUrl } = req;
    const ip = req.ip || req.socket?.remoteAddress || '-';

    res.on('finish', () => {
      const durationMs = Date.now() - start;
      const { statusCode } = res;
      const contentLength = res.getHeader('content-length') ?? '-';
      const message = `${method} ${originalUrl} ${statusCode} ${durationMs}ms ${contentLength}b ip=${ip} rid=${requestId}`;

      if (statusCode >= 500) this.logger.error(message);
      else if (statusCode >= 400) this.logger.warn(message);
      else this.logger.log(message);
    });

    next();
  }
}
