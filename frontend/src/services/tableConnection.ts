import { CLOSE_CODES, parseServerMessage, TABLE_PATH } from '@vtt/shared';
import type { TableListeners } from '../types/TableListeners';

const SHORTEST_WAIT_MS = 1000;
const LONGEST_WAIT_MS = 10_000;
const WAIT_GROWTH = 2;

function getAddress(): string {
  const { protocol, host } = window.location;
  return `${protocol === 'https:' ? 'wss' : 'ws'}://${host}${TABLE_PATH}`;
}

export class TableConnection {
  private readonly listeners: TableListeners;
  private socket: WebSocket | null = null;
  private timer: number | undefined;
  private wait = SHORTEST_WAIT_MS;

  constructor(listeners: TableListeners) {
    this.listeners = listeners;
    this.open();
  }

  close(): void {
    window.clearTimeout(this.timer);
    const { socket } = this;
    this.socket = null;
    socket?.close();
  }

  private open(): void {
    const socket = new WebSocket(getAddress());
    this.socket = socket;
    socket.addEventListener('open', () => { this.wait = SHORTEST_WAIT_MS; });
    socket.addEventListener('message', ({ data }) => { this.receive(String(data)); });
    socket.addEventListener('close', ({ code }) => { if (this.socket === socket) this.handleClose(code); });
  }

  private receive(text: string): void {
    const message = parseServerMessage(text);
    if (this.socket && message?.type === 'presence.updated') this.listeners.onPresence(message.participants);
  }

  private handleClose(code: number): void {
    this.listeners.onDisconnected();
    if (code === CLOSE_CODES.originNotAllowed) {
      this.listeners.onRefused();
      return;
    }
    if (code === CLOSE_CODES.sessionInvalid) this.listeners.onSessionOver();
    this.timer = window.setTimeout(() => { this.open(); }, this.wait);
    this.wait = Math.min(this.wait * WAIT_GROWTH, LONGEST_WAIT_MS);
  }
}
