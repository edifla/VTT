import { CLOSE_CODES, parseServerMessage, TABLE_PATH } from '@vtt/shared';
import type { CommandResult } from '../types/CommandResult';
import type { TableCommand } from '../types/TableCommand';
import type { TableListeners } from '../types/TableListeners';
import { PendingCommands } from './pendingCommands';
import { deliverMessage } from './serverMessages';

const SHORTEST_WAIT_MS = 1000;
const LONGEST_WAIT_MS = 10_000;
const WAIT_GROWTH = 2;
const OPENING_LIMIT_MS = 10_000;
const CONNECTION_LOST = 1006;

function getAddress(): string {
  const { protocol, host } = window.location;
  return `${protocol === 'https:' ? 'wss' : 'ws'}://${host}${TABLE_PATH}`;
}

export class TableConnection {
  private readonly listeners: TableListeners;
  private socket: WebSocket | null = null;
  private timer: number | undefined;
  private readonly commands = new PendingCommands(() => { this.drop(); });
  private readonly pageEvents = new AbortController();
  private wait = SHORTEST_WAIT_MS;

  constructor(listeners: TableListeners) {
    this.listeners = listeners;
    window.addEventListener('offline', () => { this.drop(); }, { signal: this.pageEvents.signal });
    this.open();
  }

  close(): void {
    this.pageEvents.abort();
    window.clearTimeout(this.timer);
    const { socket } = this;
    this.socket = null;
    socket?.close();
    this.commands.cancelAll();
  }

  async execute(command: TableCommand): Promise<CommandResult> {
    const { socket } = this;
    if (socket?.readyState !== WebSocket.OPEN) return 'DISCONNECTED';
    return this.commands.add(command, (message) => { socket.send(JSON.stringify(message)); });
  }

  private open(): void {
    const socket = new WebSocket(getAddress());
    this.socket = socket;
    this.timer = window.setTimeout(() => { this.drop(); }, OPENING_LIMIT_MS);
    socket.addEventListener('open', () => {
      window.clearTimeout(this.timer);
      this.wait = SHORTEST_WAIT_MS;
    });
    socket.addEventListener('message', ({ data }) => { if (this.socket === socket) this.receive(String(data)); });
    socket.addEventListener('close', ({ code }) => { if (this.socket === socket) this.handleClose(code); });
  }

  private drop(): void {
    const { socket } = this;
    if (!socket) return;
    this.handleClose(CONNECTION_LOST);
    socket.close();
  }

  private receive(text: string): void {
    const message = parseServerMessage(text);
    if (message) deliverMessage(message, this.listeners, this.commands);
  }

  private handleClose(code: number): void {
    this.socket = null;
    window.clearTimeout(this.timer);
    this.commands.cancelAll();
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
