import { CLOSE_CODES, parseServerMessage, TABLE_PATH } from '@vtt/shared';
import type { ServerMessage } from '@vtt/shared';
import type { CommandResult } from '../types/CommandResult';
import type { TableCommand } from '../types/TableCommand';
import type { TableListeners } from '../types/TableListeners';
import { PendingCommands } from './pendingCommands';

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
  private readonly commands = new PendingCommands();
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
    socket.addEventListener('open', () => { this.wait = SHORTEST_WAIT_MS; });
    socket.addEventListener('message', ({ data }) => { this.receive(String(data)); });
    socket.addEventListener('close', ({ code }) => { if (this.socket === socket) this.handleClose(code); });
  }

  private receive(text: string): void {
    const message = parseServerMessage(text);
    if (this.socket && message) this.handleMessage(message);
  }

  private handleMessage(message: ServerMessage): void {
    switch (message.type) {
      case 'scene.loaded':
        this.listeners.onScene(message.scene);
        break;
      case 'view.updated':
        this.listeners.onView(message);
        break;
      case 'presence.updated':
        this.listeners.onPresence(message.participants);
        break;
      case 'command.accepted':
        this.commands.finish(message.commandId, 'ACCEPTED');
        break;
      case 'command.rejected':
        this.commands.finish(message.commandId, message.reason);
        break;
    }
  }

  private handleClose(code: number): void {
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
