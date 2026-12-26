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
const WARM_UP_SECONDS = 5;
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

async function openPage(browser: Browser, address: string): Promise<Page> {
  const page = await browser.newPage({ viewport: SCREEN });
  await page.goto(address);
  await page.waitForFunction(() => 'runBenchmark' in window);
  return page;
}

async function measurePage(page: Page, seconds: number): Promise<BenchmarkResult> {
  return page.evaluate<BenchmarkResult>(`window.runBenchmark(${seconds})`);
}

async function readMemory(browser: Browser, serverId: number): Promise<[number, number, number]> {
  return Promise.all([getBrowserMemoryMb(browser, 'renderer'), getBrowserMemoryMb(browser, 'GPU'), getProcessMemoryMb(serverId)]);
}

async function measureWithServer(browser: Browser, address: string): Promise<string> {
  const server = await startServer();
  try {
    const page = await openPage(browser, address);
    await measurePage(page, WARM_UP_SECONDS);
    const [firstTab, firstGraphics, firstServer] = await readMemory(browser, server.pid ?? 0);
    const result = await measurePage(page, options.seconds);
    const [tab, graphics, vtt] = await readMemory(browser, server.pid ?? 0);
    return createReport(result, {
      tab: { startMb: firstTab, endMb: tab },
      graphics: { startMb: firstGraphics, endMb: graphics },
      server: { startMb: firstServer, endMb: vtt },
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
