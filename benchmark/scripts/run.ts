import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import type { Browser, Page } from '@playwright/test';
import { createServer } from 'vite';
import { createReport } from '../src/report.ts';
import type { BenchmarkResult } from '../src/types/BenchmarkResult.ts';
import { getProcessMemoryMb } from './processMemory.ts';
import { startServer } from './server.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SCREEN = { width: 1920, height: 1080 };
const DEFAULT_SECONDS = '30';

const { values: options } = parseArgs({
  options: {
    seconds: { type: 'string', default: DEFAULT_SECONDS },
    browser: { type: 'string' },
    headless: { type: 'boolean', default: false },
  },
});

async function getBrowserMemoryMb(browser: Browser, type: string): Promise<number> {
  const session = await browser.newBrowserCDPSession();
  const { processInfo } = await session.send('SystemInfo.getProcessInfo');
  const matches = processInfo.filter((info) => info.type === type);
  const memory = await Promise.all(matches.map(({ id }) => getProcessMemoryMb(id)));
  return Math.max(0, ...memory);
}

async function openBrowser(): Promise<Browser> {
  const location = options.browser ? { executablePath: options.browser } : { channel: 'chrome' };
  return chromium.launch({ ...location, headless: options.headless });
}

async function measurePage(page: Page, address: string): Promise<BenchmarkResult> {
  await page.goto(address);
  await page.waitForFunction(() => 'runBenchmark' in window);
  return page.evaluate<BenchmarkResult, number>('(seconds) => window.runBenchmark(seconds)', Number(options.seconds));
}

const vite = await createServer({ root: ROOT, server: { port: 0 } });
await vite.listen();
const server = await startServer();
const browser = await openBrowser();
try {
  const page = await browser.newPage({ viewport: SCREEN });
  const result = await measurePage(page, vite.resolvedUrls?.local.at(0) ?? '');
  const memory = {
    tabMb: await getBrowserMemoryMb(browser, 'renderer'),
    graphicsMb: await getBrowserMemoryMb(browser, 'GPU'),
    serverMb: await getProcessMemoryMb(server.pid ?? 0),
  };
  process.stdout.write(`\n${createReport(result, memory)}\n`);
} finally {
  await browser.close();
  server.kill();
  await vite.close();
}
