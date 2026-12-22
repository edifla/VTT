import { defineConfig } from 'vitest/config';
import { coverage } from '../../vitest.coverage.ts';

const LINT_TIMEOUT_MS = 60_000;

export default defineConfig({
  test: { include: ['tests/**/*.test.ts'], coverage, testTimeout: LINT_TIMEOUT_MS, hookTimeout: LINT_TIMEOUT_MS },
});
