import { act } from '@testing-library/react';
import { vi } from 'vitest';

export class FakeSocket extends EventTarget {
  static readonly OPEN = 1;
  static sockets: FakeSocket[] = [];
  readonly address: string;
  isClosed = false;
  readyState = 0;
  readonly sent: unknown[] = [];

  constructor(address: string) {
    super();
    this.address = address;
    FakeSocket.sockets.push(this);
  }

  static install(): void {
    FakeSocket.sockets = [];
    vi.stubGlobal('WebSocket', FakeSocket);
  }

  static get last(): FakeSocket {
    const socket = FakeSocket.sockets.at(-1);
    if (!socket) throw new Error('No connection was opened');
    return socket;
  }

  close(): void {
    this.isClosed = true;
  }

  send(text: string): void {
    this.sent.push(JSON.parse(text));
  }

  open(): void {
    this.readyState = FakeSocket.OPEN;
    act(() => { this.dispatchEvent(new Event('open')); });
  }

  receive(message: object): void {
    act(() => { this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) })); });
  }

  end(code: number): void {
    act(() => { this.dispatchEvent(new CloseEvent('close', { code })); });
  }
}
