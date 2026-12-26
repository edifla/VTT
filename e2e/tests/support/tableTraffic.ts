import type { Page } from '@playwright/test';

type Position = { column: number; row: number };
type Token = { id: string; position: Position };
type TableMessage = { type: string; tokens?: Token[]; tokenId?: string; position?: Position };
type Frame = { time: number; message: TableMessage };

export type Traffic = { sent: Frame[]; received: Frame[] };

function isSamePosition(first: Position | undefined, second: Position | undefined): boolean {
  return first?.column === second?.column && first?.row === second?.row;
}

function findPosition({ message }: Frame, tokenId: string | undefined): Position | undefined {
  return message.tokens?.find(({ id }) => id === tokenId)?.position;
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
  const tokenId = moves[0]?.message.tokenId;
  const views = received.filter((frame) => findPosition(frame, tokenId));
  const arrivals = views.filter((frame, index) => {
    const previous = views[index - 1];
    return previous && !isSamePosition(findPosition(frame, tokenId), findPosition(previous, tokenId));
  });
  return moves.map(({ time, message: { position } }, index) => {
    const arrival = arrivals[index];
    return arrival && isSamePosition(findPosition(arrival, tokenId), position) ? arrival.time - time : Infinity;
  });
}
