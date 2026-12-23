import { once } from 'node:events';
import type { FastifyInstance } from 'fastify';
import { WebSocket } from 'ws';
import type { ClientOptions } from 'ws';

export type TableClient = { socket: WebSocket; messages: unknown[]; closed: Promise<number> };

export async function listen(app: FastifyInstance): Promise<string> {
  return (await app.listen({ port: 0, host: '127.0.0.1' })).replace('http', 'ws');
}

export async function openTable(address: string, token = '', options: ClientOptions = {}): Promise<TableClient> {
  const origin = address.replace('ws', 'http');
  const headers = { cookie: `vtt_session=${token}` };
  const socket = new WebSocket(`${address}/api/table`, { origin, headers, ...options });
  const messages: unknown[] = [];
  socket.on('message', (data: Buffer) => { messages.push(JSON.parse(data.toString('utf8'))); });
  const closed = once(socket, 'close').then(([code]) => Number(code));
  await once(socket, 'open');
  return { socket, messages, closed };
}
