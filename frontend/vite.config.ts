import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { sourceConditions } from '../vite.conditions.js';

const DEFAULT_PORT = '3000';
const REPOSITORY_ROOT = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig(({ mode }) => {
  const { PORT = DEFAULT_PORT } = loadEnv(mode, REPOSITORY_ROOT, 'PORT');
  return {
    ...sourceConditions,
    plugins: [react(), tailwindcss()],
    server: { proxy: { '/api': { target: `http://localhost:${PORT}`, ws: true } } },
  };
});
