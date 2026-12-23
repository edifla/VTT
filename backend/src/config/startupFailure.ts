import { InvalidEnvironmentError } from './environment.js';
import { logger } from './logger.js';
import { StartupError } from './StartupError.js';

function isPortInUse(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'EADDRINUSE';
}

function logFailure(error: unknown): void {
  if (isPortInUse(error)) {
    logger.error('The port is already in use. Close the other program or change PORT in the .env file.');
    return;
  }
  if (error instanceof InvalidEnvironmentError) {
    logger.error(`${error.message}. Change it in the .env file.`);
    return;
  }
  if (error instanceof StartupError) {
    logger.error(error.message);
    return;
  }
  logger.error('The server could not start', error);
}

export function exitAfterStartupFailure(error: unknown): never {
  logFailure(error);
  process.exit(1);
}
