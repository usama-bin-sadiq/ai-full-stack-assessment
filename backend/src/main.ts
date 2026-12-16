import {
  registerUnhandledRejectionHandler,
  registerUncaughtExceptionHandler,
} from './common/handlers/unhandled-rejection.handler';
import { createApp } from './create-app';

registerUnhandledRejectionHandler();
registerUncaughtExceptionHandler();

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

bootstrap();
