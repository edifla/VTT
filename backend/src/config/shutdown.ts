import type { FastifyInstance } from 'fastify';
import { logger } from './logger.js';

const SHUTDOWN_TIMEOUT_MS = 10_000;

async function shutdown(app: FastifyInstance): Promise<void> {
  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  try {
    await app.close();
    process.exit(0);
  } catch (error) {
    logger.error('Shutdown failed', error);
    process.exit(1);
  }
}

export function registerShutdown(app: FastifyInstance): void {
  process.once('SIGINT', () => void shutdown(app));
  process.once('SIGTERM', () => void shutdown(app));
}
