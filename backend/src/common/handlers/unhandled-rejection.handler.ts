import { Logger } from '@nestjs/common';
import { Messages } from '../constants/messages.constant';

const logger = new Logger('UnhandledRejection');

export function registerUnhandledRejectionHandler() {
  process.on('unhandledRejection', (reason: unknown, promise: Promise<any>) => {
    logger.error(
      `Unhandled Promise Rejection at: ${promise}, reason: ${reason instanceof Error ? reason.stack : reason}`
    );
    // Log but don't crash - let the HTTP exception filter handle API errors gracefully
  });

  process.on('rejectionHandled', (promise: Promise<any>) => {
    logger.warn('A previously unhandled rejection was handled:', promise);
  });
}

export function registerUncaughtExceptionHandler() {
  process.on('uncaughtException', (error: Error) => {
    logger.fatal(
      `Uncaught Exception: ${error.message}\nStack: ${error.stack}`,
      error.stack
    );
    // Exit with failure code after logging
    process.exit(1);
  });

  process.on('uncaughtExceptionMonitor', (error: Error, origin: string) => {
    logger.error(`Uncaught Exception Monitor - Origin: ${origin}`, error.stack);
  });
}
