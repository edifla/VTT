import type { PasswordAttempts } from '../types/PasswordAttempts.js';
import { RequestError } from './RequestError.js';

const ALLOWED_ATTEMPTS = 5;
const MS_PER_SECOND = 1000;
const BLOCK_MS = 60_000;
const FORGET_MS = 900_000;

function isOver({ count, lastAt }: PasswordAttempts, now: number): boolean {
  return now >= lastAt + (count >= ALLOWED_ATTEMPTS ? BLOCK_MS : FORGET_MS);
}

export class AttemptLimiter {
  private readonly attempts = new Map<string, PasswordAttempts>();

  register(key: string): void {
    const now = performance.now();
    this.forgetOld(now);
    const { count, lastAt } = this.attempts.get(key) ?? { count: 0, lastAt: 0 };
    if (count >= ALLOWED_ATTEMPTS) {
      const remaining = lastAt + BLOCK_MS - now;
      throw new RequestError({ code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: Math.ceil(remaining / MS_PER_SECOND) });
    }
    this.attempts.set(key, { count: count + 1, lastAt: now });
  }

  clear(key: string): void {
    this.attempts.delete(key);
  }

  private forgetOld(now: number): void {
    for (const [key, attempts] of this.attempts) {
      if (isOver(attempts, now)) this.attempts.delete(key);
    }
  }
}
