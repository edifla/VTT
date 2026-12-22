import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../src/config/logger.js';
import { exitAfterStartupFailure } from '../../src/config/startupFailure.js';

describe('exitAfterStartupFailure', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the cause of an unexpected failure', () => {
    const exit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    const failure = new Error('disk full');

    exitAfterStartupFailure(failure);

    expect(logError).toHaveBeenCalledExactlyOnceWith('The server could not start', failure);
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });
});
