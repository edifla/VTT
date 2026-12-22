import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { coverage } from '../vitest.coverage.js';

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', include: ['tests/**/*.test.{ts,tsx}'], coverage },
});
