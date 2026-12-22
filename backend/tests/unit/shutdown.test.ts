import { fastify } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { logger } from '../../src/config/logger.js';
import { registerShutdown } from '../../src/config/shutdown.js';

describe('registerShutdown', () => {
  let exit: MockInstance<typeof process.exit>;

  beforeEach(() => {
    vi.useFakeTimers();
    exit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
  });

  afterEach(() => {
    process.removeAllListeners('SIGINT');
    process.removeAllListeners('SIGTERM');
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each(['SIGINT', 'SIGTERM'] as const)('closes the server before exiting on %s', async (signal) => {
    const app = fastify();
    const close = vi.spyOn(app, 'close').mockResolvedValue(undefined);
    registerShutdown(app);

    process.emit(signal);

    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(0));
    expect(close).toHaveBeenCalledOnce();
  });

  it('exits with an error when the server cannot close', async () => {
    const app = fastify();
    const failure = new Error('still busy');
    vi.spyOn(app, 'close').mockRejectedValue(failure);
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    registerShutdown(app);

    process.emit('SIGTERM');

    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(1));
    expect(logError).toHaveBeenCalledWith('Shutdown failed', failure);
  });

  it('forces the exit when closing takes too long', () => {
    const app = fastify();
    vi.spyOn(app, 'close').mockReturnValue(new Promise(() => undefined) as never);
    registerShutdown(app);

    process.emit('SIGTERM');
    vi.advanceTimersByTime(10_000);

    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });
});
