import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { Messages } from '../constants/messages.constant';
import { ApiResponse } from '../interfaces/api-response.interface';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        exceptionResponse &&
        typeof exceptionResponse === 'object' &&
        'message' in exceptionResponse
      ) {
        const resp = exceptionResponse as Record<string, any>;
        message = resp.message || Messages.ERROR_INTERNAL_SERVER;
      } else {
        message = Messages.ERROR_INTERNAL_SERVER;
      }
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = Messages.ERROR_INTERNAL_SERVER;
      this.logger.error(
        `Unhandled exception: ${exception instanceof Error ? exception.stack : String(exception)}`
      );
    }

    // On 401, clear the HttpOnly token cookie via Set-Cookie so browser removes it
    if (status === HttpStatus.UNAUTHORIZED) {
      const isSecure = process.env.NODE_ENV === 'production';
      const sameSite = process.env.NODE_ENV === 'production' ? 'none' : 'strict';
      response.cookie('token', '', {
        httpOnly: true,
        secure: isSecure,
        sameSite,
        path: '/',
        expires: new Date(0),
      });
      response.cookie('csrf_token', '', {
        httpOnly: false,
        secure: isSecure,
        sameSite,
        path: '/',
        expires: new Date(0),
      });
    }

    const errorResponse: ApiResponse = {
      success: false,
      message,
      data: null,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(status).json(errorResponse);
  }
}
