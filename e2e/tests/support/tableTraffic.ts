import type { Page } from '@playwright/test';

type Position = { column: number; row: number };
type Token = { id: string; position: Position };
type TableMessage = { type: string; tokens?: Token[]; tokenId?: string; position?: Position };
type Frame = { time: number; message: TableMessage };

export type Traffic = { sent: Frame[]; received: Frame[] };

function isAt(token: Token, { tokenId, position }: TableMessage): boolean {
  return token.id === tokenId && token.position.column === position?.column && token.position.row === position.row;
}

export function recordTraffic(page: Page): Traffic {
  const traffic: Traffic = { sent: [], received: [] };
  function record(frames: Frame[], payload: string | Buffer): void {
    frames.push({ time: performance.now(), message: JSON.parse(String(payload)) as TableMessage });
  }
  page.on('websocket', (socket) => {
    socket.on('framesent', ({ payload }) => { record(traffic.sent, payload); });
    socket.on('framereceived', ({ payload }) => { record(traffic.received, payload); });
  });
  return traffic;
}

export function getSeenTokens({ received }: Traffic): Record<string, Position> {
  const tokens = received.findLast(({ message }) => message.type === 'view.updated')?.message.tokens ?? [];
  return Object.fromEntries(tokens.map(({ id, position }) => [id, position]));
}

export function getDelays({ sent }: Traffic, { received }: Traffic): number[] {
  const moves = sent.filter(({ message }) => message.type === 'token.move');
  return moves.map(({ time, message }) => {
    const arrival = received.find((frame) => frame.time >= time && frame.message.tokens?.some((token) => isAt(token, message)));
    return arrival ? arrival.time - time : Infinity;
  });
}
