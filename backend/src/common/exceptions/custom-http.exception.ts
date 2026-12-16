import { HttpException, HttpStatus } from '@nestjs/common';
import { Messages } from '../constants/messages.constant';

export class CustomHttpException extends HttpException {
  constructor(message: string, statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR) {
    super(
      {
        success: false,
        message,
        statusCode,
        timestamp: new Date().toISOString(),
      },
      statusCode
    );
  }
}

export class InsufficientCreditsException extends CustomHttpException {
  constructor() {
    super(Messages.CREDITS_INSUFFICIENT, HttpStatus.BAD_REQUEST);
  }
}

export class UnauthorizedException extends CustomHttpException {
  constructor(message: string = Messages.AUTH_INVALID_CREDENTIALS) {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}

export class NotFoundCustomException extends CustomHttpException {
  constructor(message: string = Messages.ERROR_NOT_FOUND) {
    super(message, HttpStatus.NOT_FOUND);
  }
}

export class ValidationException extends CustomHttpException {
  constructor(message: string = Messages.ERROR_VALIDATION_FAILED) {
    super(message, HttpStatus.BAD_REQUEST);
  }
}
