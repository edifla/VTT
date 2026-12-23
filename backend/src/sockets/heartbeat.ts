import type { WebSocket } from '@fastify/websocket';

const CHECK_INTERVAL_MS = 10_000;

export function startHeartbeat(sockets: ReadonlySet<WebSocket>, onCheck: () => void): () => void {
  const waiting = new WeakSet<WebSocket>();
  function check(socket: WebSocket): void {
    if (waiting.has(socket)) {
      socket.terminate();
      return;
    }
    waiting.add(socket);
    socket.once('pong', () => waiting.delete(socket));
    socket.ping();
  }
  const timer = setInterval(() => {
    sockets.forEach(check);
    onCheck();
  }, CHECK_INTERVAL_MS);
  return () => { clearInterval(timer); };
}
