import { defineConfig } from 'vitest/config';
import { sourceConditions } from '../../vite.conditions.js';
import { coverage } from '../../vitest.coverage.js';

export default defineConfig({
  ...sourceConditions,
  test: { include: ['tests/**/*.test.ts'], coverage },
});
