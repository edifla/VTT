import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const PORT = '3100';
const WORLDS_PATH = mkdtempSync(join(tmpdir(), 'vtt-e2e-'));
const ADDRESS = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'tests',
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: ADDRESS, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    { command: 'npm start', cwd: '..', url: ADDRESS, env: { PORT, WORLDS_PATH } },
    { command: 'npm run page -w benchmark', cwd: '..', url: 'http://localhost:3101' },
  ],
});
