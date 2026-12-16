import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Messages } from '../../common/constants/messages.constant';

/**
 * JWT Authentication Guard.
 * Protects routes by requiring a valid JWT token.
 * The token is expected in the Authorization header (Bearer scheme),
 * which is populated from the HttpOnly cookie by CookieParserMiddleware.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    // Add custom logic here if needed (e.g., role-based access)
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      // Never leak whether the token was expired vs invalid
      throw err || new UnauthorizedException(Messages.AUTH_INVALID_CREDENTIALS);
    }
    return user;
  }
}
