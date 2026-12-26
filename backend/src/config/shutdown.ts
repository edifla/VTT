import type { FastifyInstance } from 'fastify';
import { logger } from './logger.js';

const SIGNALS = ['SIGINT', 'SIGTERM'] as const;
const REQUEST_WAIT_MS = 2000;
const SHUTDOWN_TIMEOUT_MS = 8000;

async function shutdown(app: FastifyInstance): Promise<void> {
  logger.info('Saving the world before closing. Please wait.');
  setTimeout(() => { app.server.closeAllConnections(); }, REQUEST_WAIT_MS).unref();
  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  try {
    await app.close();
    logger.info('VTT closed. Everything is saved.');
    process.exit(0);
  } catch (error) {
    logger.error('Shutdown failed', error);
    process.exit(1);
  }
}

export function registerShutdown(app: FastifyInstance): void {
  let isClosing = false;
  function handleSignal(): void {
    if (isClosing) return;
    isClosing = true;
    void shutdown(app);
  }
  SIGNALS.forEach((signal) => { process.on(signal, handleSignal); });
}
