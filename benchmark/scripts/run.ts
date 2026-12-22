import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import type { Browser, Page } from '@playwright/test';
import { createServer } from 'vite';
import { createReport } from '../src/report.ts';
import type { BenchmarkResult } from '../src/types/BenchmarkResult.ts';
import { readOptions } from './options.ts';
import { getProcessMemoryMb } from './processMemory.ts';
import { startServer, stopServer } from './server.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SCREEN = { width: 1920, height: 1080 };
const ARGUMENTS_START = 2;
const options = readOptions(process.argv.slice(ARGUMENTS_START));

async function getBrowserMemoryMb(browser: Browser, type: string): Promise<number> {
  const session = await browser.newBrowserCDPSession();
  const { processInfo } = await session.send('SystemInfo.getProcessInfo');
  const matches = processInfo.filter((info) => info.type === type);
  const memory = await Promise.all(matches.map(({ id }) => getProcessMemoryMb(id)));
  return Math.max(0, ...memory);
}

async function openBrowser(): Promise<Browser> {
  const location = options.browser ? { executablePath: options.browser } : { channel: 'chrome' };
  return chromium.launch({ ...location, headless: options.isHeadless });
}

async function measurePage(page: Page, address: string): Promise<BenchmarkResult> {
  await page.goto(address);
  await page.waitForFunction(() => 'runBenchmark' in window);
  return page.evaluate<BenchmarkResult>(`window.runBenchmark(${options.seconds})`);
}

async function measureWithServer(browser: Browser, address: string): Promise<string> {
  const server = await startServer();
  try {
    const page = await browser.newPage({ viewport: SCREEN });
    const result = await measurePage(page, address);
    return createReport(result, {
      tabMb: await getBrowserMemoryMb(browser, 'renderer'),
      graphicsMb: await getBrowserMemoryMb(browser, 'GPU'),
      serverMb: await getProcessMemoryMb(server.pid ?? 0),
    });
  } finally {
    await stopServer(server);
  }
}

async function measureInBrowser(address: string): Promise<string> {
  const browser = await openBrowser();
  try {
    return await measureWithServer(browser, address);
  } finally {
    await browser.close();
  }
}

const vite = await createServer({ root: ROOT, server: { port: 0 } });
try {
  await vite.listen();
  const report = await measureInBrowser(vite.resolvedUrls?.local.at(0) ?? '');
  process.stdout.write(`\n${report}\n`);
} finally {
  await vite.close();
}
