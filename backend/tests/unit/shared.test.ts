import { parseClientMessage } from '@vtt/shared';
import { describe, expect, it } from 'vitest';

const TOGGLE = { type: 'light.toggle', commandId: 'c1', lightId: 'light-1', isLit: true };

describe('shared contracts in the server', () => {
  it('reads a command from the browser', () => {
    expect(parseClientMessage(JSON.stringify(TOGGLE))).toEqual({ isValid: true, message: TOGGLE });
  });

  it('rejects a command outside the contract', () => {
    const command = { ...TOGGLE, isLit: 'yes' };

    expect(parseClientMessage(JSON.stringify(command))).toEqual({ isValid: false, commandId: 'c1' });
  });
});
