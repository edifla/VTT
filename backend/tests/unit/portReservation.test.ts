import { once } from 'node:events';
import { connect, createServer } from 'node:net';
import { describe, expect, it, vi } from 'vitest';
import { holdPort } from '../../src/config/portReservation.js';
import { findFreePort } from '../support/findFreePort.js';

const HOST = '127.0.0.1';

describe('holdPort', () => {
  it('does not prepare anything when the port is in use', async () => {
    const port = await findFreePort();
    const otherProgram = createServer().listen(port, HOST);
    await once(otherProgram, 'listening');
    const prepare = vi.fn();

    const hold = holdPort({ port, host: HOST }, prepare);

    await expect(hold).rejects.toThrow('EADDRINUSE');
    expect(prepare).not.toHaveBeenCalled();
    otherProgram.close();
  });

  it('keeps the port from another server during the preparation', async () => {
    const address = { port: await findFreePort(), host: HOST };

    const secondStart = holdPort(address, () => holdPort(address, () => Promise.resolve('second')));

    await expect(secondStart).rejects.toThrow('EADDRINUSE');
  });

  it('frees the port even when a browser tries to connect', async () => {
    const address = { port: await findFreePort(), host: HOST };
    await holdPort(address, async () => {
      await once(connect(address), 'close');
    });

    await expect(holdPort(address, () => Promise.resolve('free'))).resolves.toBe('free');
  });

  it('frees the port when the preparation fails', async () => {
    const address = { port: await findFreePort(), host: HOST };
    const failure = holdPort(address, () => Promise.reject(new Error('damaged')));
    await expect(failure).rejects.toThrow('damaged');

    await expect(holdPort(address, () => Promise.resolve('free'))).resolves.toBe('free');
  });
});
