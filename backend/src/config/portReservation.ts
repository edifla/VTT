import { once } from 'node:events';
import { createServer } from 'node:net';
import type { ServerAddress } from '../types/ServerAddress.js';

export async function holdPort<T>(address: ServerAddress, prepare: () => Promise<T>): Promise<T> {
  const reservation = createServer((socket) => { socket.destroy(); }).listen(address);
  await once(reservation, 'listening');
  try {
    return await prepare();
  } finally {
    reservation.close();
    await once(reservation, 'close');
  }
}
