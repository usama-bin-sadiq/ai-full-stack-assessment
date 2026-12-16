import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

interface ParsedCookies {
  [key: string]: string;
}

function parseCookies(cookieHeader: string | undefined): ParsedCookies {
  const cookies: ParsedCookies = {};
  if (!cookieHeader) return cookies;

  cookieHeader.split(';').forEach((cookie) => {
    const [name, ...valueParts] = cookie.split('=');
    if (name) {
      cookies[name.trim()] = decodeURIComponent(valueParts.join('=').trim());
    }
  });
  return cookies;
}

@Injectable()
export class CookieParserMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    req.cookies = parseCookies(req.headers.cookie);

    // If there's an HttpOnly token cookie and no Authorization header,
    // inject it so Passport's Bearer extractor can find it
    if (req.cookies?.token && !req.headers.authorization) {
      req.headers.authorization = `Bearer ${req.cookies.token}`;
    }

    next();
  }
}

declare global {
  namespace Express {
    interface Request {
      cookies?: Record<string, string>;
    }
  }
}
