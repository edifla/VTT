import { describe, expect, it } from 'vitest';
import { parseClientMessage } from '../../src/index.js';
import { CLIENT_MESSAGES } from '../support/examples.js';

const MOVE = { type: 'token.move', commandId: 'c1', tokenId: 't1', position: { column: 1, row: 2 } };

describe('parseClientMessage', () => {
  it.each(CLIENT_MESSAGES)('accepts $type $commandId', (message) => {
    expect(parseClientMessage(JSON.stringify(message))).toEqual({ isValid: true, message });
  });

  it.each([
    { name: 'an unknown type', content: { ...MOVE, type: 'token.delete' } },
    { name: 'a fraction of a square', content: { ...MOVE, position: { column: 1.5, row: 2 } } },
    { name: 'a position in text', content: { ...MOVE, position: { column: '1', row: 2 } } },
    { name: 'a number too large to be exact', content: { ...MOVE, position: { column: 1e300, row: 2 } } },
    { name: 'a missing field', content: { ...MOVE, tokenId: undefined } },
    { name: 'an empty id', content: { ...MOVE, tokenId: '' } },
    { name: 'an id that is too long', content: { ...MOVE, tokenId: 'a'.repeat(65) } },
    { name: 'an unexpected field', content: { ...MOVE, role: 'gm' } },
  ])('rejects $name and keeps the command id', ({ content }) => {
    expect(parseClientMessage(JSON.stringify(content))).toEqual({ isValid: false, commandId: 'c1' });
  });

  it.each(['', '{', 'null', '[]', '"text"', '{"type":"token.move","commandId":7}'])(
    'rejects %s without a command id',
    (text) => {
      expect(parseClientMessage(text)).toEqual({ isValid: false, commandId: null });
    },
  );
});
