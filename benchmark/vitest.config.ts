import { defineConfig } from 'vitest/config';
import { sourceConditions } from '../vite.conditions.ts';
import { coverage } from '../vitest.coverage.ts';

export default defineConfig({
  ...sourceConditions,
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      ...coverage,
      include: [...coverage.include, 'scripts/**/*.ts'],
      exclude: ['src/main.ts', 'src/runScene.ts', 'scripts/run.ts'],
    },
  },
});
