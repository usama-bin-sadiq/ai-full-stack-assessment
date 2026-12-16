import { Injectable, NestMiddleware, PayloadTooLargeException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

const MAX_BODY_SIZE = 1024 * 1024; // 1 MB

@Injectable()
export class BodySizeLimitMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    let received = 0;

    req.on('data', (chunk) => {
      received += chunk.length;
      if (received > MAX_BODY_SIZE) {
        // Destroy the connection to prevent large payload processing
        req.socket?.destroy();
      }
    });

    req.on('end', () => {
      next();
    });

    req.on('error', () => {
      // Request already destroyed
    });
  }
}
