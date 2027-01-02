import { expect } from '@playwright/test';
import type { Browser, Page } from '@playwright/test';
import { enterTable, registerPlayer, setUpTable } from './support/participants.js';
import { test } from './support/table.js';
import { getDelays, getSeenTokens, recordTraffic } from './support/tableTraffic.js';
import type { Traffic } from './support/tableTraffic.js';

const OBSERVERS = ['Caio', 'Davi', 'Eva'];
const MOVES_TO_THE_TORCH = ['ArrowUp', 'ArrowUp', 'ArrowUp'];
const MOVES_PER_PLAYER = 50;
const ENTRY_LIMIT_MS = 30_000;
const LONGEST_RUN_MS = 180_000;
const SMALL_SCREEN = { width: 1024, height: 640 };
const LAST_TOKENS = { warrior: { column: 6, row: 1 }, goblin: { column: 13, row: 1 } };
const PORTIONS = [0.5, 0.95];

type Participant = { page: Page; traffic: Traffic };

async function enter(browser: Browser, address: string, name: string): Promise<Participant> {
  const page = await (await browser.newContext({ viewport: SMALL_SCREEN })).newPage();
  const traffic = recordTraffic(page);
  const start = performance.now();
  await enterTable(page, address, name);
  expect(performance.now() - start).toBeLessThan(ENTRY_LIMIT_MS);
  return { page, traffic };
}

async function giveToken(gm: Page, token: string, player: string): Promise<void> {
  await registerPlayer(gm, player);
  await gm.getByLabel(`Quem controla ${token}`).selectOption(player);
  await expect(gm.getByText(`${token} foi entregue ao jogador.`)).toBeVisible();
}

async function move({ page, traffic }: Participant, key: string): Promise<void> {
  const answers = (): number => traffic.received.filter(({ message }) => message.type === 'command.accepted').length;
  const before = answers();
  await page.keyboard.press(key);
  await expect.poll(answers, { intervals: [10] }).toBe(before + 1);
}

function getMoves(first: string, second: string): string[] {
  return Array.from({ length: MOVES_PER_PLAYER }, (_, index) => MOVES_TO_THE_TORCH[index] ?? (index % 2 === 0 ? first : second));
}

async function enterObservers(gm: Page, browser: Browser, address: string): Promise<Participant[]> {
  const observers: Participant[] = [];
  for (const name of OBSERVERS) {
    await registerPlayer(gm, name);
    observers.push(await enter(browser, address, name));
  }
  return observers;
}

function describeDelays(delays: readonly number[]): string {
  const sorted = delays.toSorted((a, b) => a - b);
  return PORTIONS.map((portion) => `${portion * 100}%: ${sorted[Math.floor(sorted.length * portion)]?.toFixed(0)} ms`).join(', ');
}

test('keeps a GM and 5 players in agreement after 100 moves', async ({ page: gm, table, browser }) => {
  test.setTimeout(LONGEST_RUN_MS);
  await gm.setViewportSize(SMALL_SCREEN);
  const gmTraffic = recordTraffic(gm);
  await setUpTable(gm, table.setupAddress);
  await giveToken(gm, 'Guerreira', 'Ana');
  await giveToken(gm, 'Goblin', 'Bia');
  const ana = await enter(browser, table.address, 'Ana');
  const bia = await enter(browser, table.address, 'Bia');
  const observers = await enterObservers(gm, browser, table.address);
  await ana.page.getByRole('button', { name: /Guerreira/ }).click();
  await bia.page.getByRole('button', { name: /Goblin/ }).click();

  const biaMoves = getMoves('ArrowLeft', 'ArrowRight');
  for (const [index, key] of getMoves('ArrowRight', 'ArrowLeft').entries()) {
    await move(ana, key);
    await move(bia, biaMoves[index] ?? '');
  }

  await expect.poll(() => [gmTraffic, ana.traffic, bia.traffic].map(getSeenTokens)).toEqual([LAST_TOKENS, LAST_TOKENS, LAST_TOKENS]);
  observers.forEach(({ traffic }) => { expect(JSON.stringify(traffic.received)).not.toMatch(/warrior|goblin/); });
  const delays = [ana, bia].flatMap(({ traffic }) => getDelays(traffic, gmTraffic));
  test.info().annotations.push({ type: 'delay', description: describeDelays(delays) });
  expect(delays).toHaveLength(MOVES_PER_PLAYER * 2);
  expect(delays).not.toContain(Infinity);
});
