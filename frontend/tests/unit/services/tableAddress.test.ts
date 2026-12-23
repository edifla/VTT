import { afterEach, describe, expect, it, vi } from 'vitest';
import { TableConnection } from '../../../src/services/tableConnection';
import { FakeSocket } from '../../support/FakeSocket';
import { createListeners } from '../../support/listeners';

const LISTENERS = createListeners();

describe('address of the table', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([
    { protocol: 'https:', address: 'wss://mesa.example.com/api/table' },
    { protocol: 'http:', address: 'ws://mesa.example.com/api/table' },
  ])('is $address on a page opened by $protocol', ({ protocol, address }) => {
    FakeSocket.install();
    vi.stubGlobal('location', { protocol, host: 'mesa.example.com' });

    const connection = new TableConnection(LISTENERS);

    expect(FakeSocket.last.address).toBe(address);
    connection.close();
  });
});
