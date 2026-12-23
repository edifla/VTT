import type { PasswordAttempts } from '../types/PasswordAttempts.js';
import { RequestError } from './RequestError.js';

const ALLOWED_ATTEMPTS = 5;
const MS_PER_SECOND = 1000;
const BLOCK_MS = 60_000;
const FORGET_MS = 900_000;

function isOver({ count, lastAt }: PasswordAttempts): boolean {
  return performance.now() >= lastAt + (count >= ALLOWED_ATTEMPTS ? BLOCK_MS : FORGET_MS);
}

export class AttemptLimiter {
  private readonly attempts = new Map<string, PasswordAttempts>();

  register(key: string): void {
    this.forgetOld();
    const { count, lastAt } = this.attempts.get(key) ?? { count: 0, lastAt: 0 };
    if (count >= ALLOWED_ATTEMPTS) {
      const remaining = lastAt + BLOCK_MS - performance.now();
      throw new RequestError({ code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: Math.ceil(remaining / MS_PER_SECOND) });
    }
    this.attempts.set(key, { count: count + 1, lastAt: performance.now() });
  }

  clear(key: string): void {
    this.attempts.delete(key);
  }

  private forgetOld(): void {
    for (const [key, attempts] of this.attempts) {
      if (isOver(attempts)) this.attempts.delete(key);
    }
  }
}
