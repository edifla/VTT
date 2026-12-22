import { defineConfig } from 'vitest/config';
import { sourceConditions } from '../../vite.conditions.ts';
import { coverage } from '../../vitest.coverage.ts';

const LINT_TIMEOUT_MS = 60_000;

export default defineConfig({
  ...sourceConditions,
  test: { include: ['tests/**/*.test.ts'], coverage, testTimeout: LINT_TIMEOUT_MS, hookTimeout: LINT_TIMEOUT_MS },
});
