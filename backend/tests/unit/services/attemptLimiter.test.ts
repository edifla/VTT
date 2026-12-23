import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AttemptLimiter } from '../../../src/services/attemptLimiter.js';

function attempt(limiter: AttemptLimiter, times: number, key = 'gm 10.0.0.1'): void {
  for (let turn = 0; turn < times; turn += 1) limiter.register(key);
}

describe('AttemptLimiter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('allows five attempts and blocks the sixth', () => {
    const limiter = new AttemptLimiter();
    attempt(limiter, 5);

    const sixth = () => { attempt(limiter, 1); };

    expect(sixth).toThrow(expect.objectContaining({ response: { code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: 60 } }));
  });

  it('tells how long is left, without extending the block', () => {
    const limiter = new AttemptLimiter();
    attempt(limiter, 5);
    vi.advanceTimersByTime(20_000);
    expect(() => { attempt(limiter, 1); }).toThrow();
    vi.advanceTimersByTime(39_500);

    const late = () => { attempt(limiter, 1); };

    expect(late).toThrow(expect.objectContaining({ response: { code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: 1 } }));
  });

  it('never tells to wait zero seconds when the minute ends during the attempt', () => {
    const limiter = new AttemptLimiter();
    attempt(limiter, 5);
    const start = performance.now();
    vi.spyOn(performance, 'now').mockReturnValueOnce(start + 59_999).mockReturnValue(start + 60_000);

    const sixth = () => { attempt(limiter, 1); };

    expect(sixth).toThrow(expect.objectContaining({ response: { code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: 1 } }));
  });

  it('allows five more attempts after one minute', () => {
    const limiter = new AttemptLimiter();
    attempt(limiter, 5);
    vi.advanceTimersByTime(60_000);

    const next = () => { attempt(limiter, 5); };

    expect(next).not.toThrow();
    expect(() => { attempt(limiter, 1); }).toThrow();
  });

  it('counts slow attempts together', () => {
    const limiter = new AttemptLimiter();
    attempt(limiter, 4);
    vi.advanceTimersByTime(120_000);
    attempt(limiter, 1);

    const sixth = () => { attempt(limiter, 1); };

    expect(sixth).toThrow();
  });

  it('starts again after a success', () => {
    const limiter = new AttemptLimiter();
    attempt(limiter, 4);
    limiter.clear('gm 10.0.0.1');

    const next = () => { attempt(limiter, 5); };

    expect(next).not.toThrow();
  });

  it('does not block another name or address', () => {
    const limiter = new AttemptLimiter();
    attempt(limiter, 5);

    const other = () => { attempt(limiter, 1, 'gm 10.0.0.2'); };

    expect(other).not.toThrow();
  });
});
