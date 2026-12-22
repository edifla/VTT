import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { expect, test } from '@playwright/test';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const COMMAND = 'npm run benchmark -w benchmark -- --seconds=1 --headless';
const SERVER_ADDRESS = 'http://localhost:3000';
const LONGEST_RUN_MS = 120_000;
const execute = promisify(exec);

test('prints speed and memory when the benchmark command runs', async ({ playwright, launchOptions }) => {
  test.setTimeout(LONGEST_RUN_MS);
  const browser = launchOptions.executablePath ?? playwright.chromium.executablePath();

  const { stdout } = await execute(`${COMMAND} "--browser=${browser}"`, { cwd: ROOT });

  expect(stdout).toMatch(/^Placa de vídeo: .+/m);
  expect(stdout).toMatch(/^Token em movimento: \d+\.\d quadros\/s/m);
  expect(stdout).toMatch(/^Token e câmera em movimento: \d+\.\d quadros\/s/m);
  expect(stdout).toMatch(/^Aba do navegador: [1-9]\d* MB/m);
  expect(stdout).toMatch(/^Processo de vídeo do navegador: [1-9]\d* MB/m);
  expect(stdout).toMatch(/^Servidor: [1-9]\d* MB/m);
});

test('stops the server when the browser does not open', async ({ request }) => {
  const run = execute(`${COMMAND} --browser=missing-browser`, { cwd: ROOT });

  await expect(run).rejects.toThrow('missing-browser');
  await expect(request.get(SERVER_ADDRESS)).rejects.toThrow('ECONNREFUSED');
});
