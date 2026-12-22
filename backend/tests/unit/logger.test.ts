import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../src/config/logger.js';

describe('logger', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-01-02T03:04:05.000Z') });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('writes information with date and level', () => {
    const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    logger.info('Server started');

    expect(output).toHaveBeenCalledExactlyOnceWith('2026-01-02T03:04:05.000Z INFO Server started');
  });

  it('writes errors with their cause', () => {
    const output = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const cause = new Error('disk full');

    logger.error('Could not save', cause);

    expect(output).toHaveBeenCalledExactlyOnceWith('2026-01-02T03:04:05.000Z ERROR Could not save', cause);
  });
});
