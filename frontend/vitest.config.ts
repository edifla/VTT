import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { sourceConditions } from '../vite.conditions.js';
import { coverage } from '../vitest.coverage.js';

export default defineConfig({
  ...sourceConditions,
  plugins: [react()],
  test: { environment: 'jsdom', include: ['tests/**/*.test.{ts,tsx}'], coverage },
});
