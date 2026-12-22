import { defineConfig } from 'vitest/config';
import { coverage } from '../../vitest.coverage.js';

export default defineConfig({
  test: { include: ['tests/**/*.test.ts'], coverage },
});
