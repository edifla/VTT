import { parseServerMessage } from '@vtt/shared';
import { describe, expect, it } from 'vitest';

const REJECTION = { type: 'command.rejected', commandId: 'c1', reason: 'BLOCKED' };

describe('shared contracts in the browser', () => {
  it('reads a message from the server', () => {
    expect(parseServerMessage(JSON.stringify(REJECTION))).toEqual(REJECTION);
  });

  it('rejects a message outside the contract', () => {
    expect(parseServerMessage(JSON.stringify({ ...REJECTION, reason: 'HIDDEN' }))).toBeNull();
  });
});
