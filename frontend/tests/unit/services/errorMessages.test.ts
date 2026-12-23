import { describe, expect, it } from 'vitest';
import { describeError } from '../../../src/services/errorMessages';
import { ServerError } from '../../../src/services/ServerError';

describe('describeError', () => {
  it.each([
    { error: new ServerError('NAME_TAKEN'), text: 'Já existe alguém com este nome. Escolha outro.' },
    { error: new ServerError('TOO_MANY_ATTEMPTS', 42), text: 'Muitas tentativas. Tente de novo em 42 segundos.' },
    { error: new ServerError('TOO_MANY_ATTEMPTS', 1), text: 'Muitas tentativas. Tente de novo em 1 segundo.' },
    { error: new Error('internal detail'), text: 'O servidor não conseguiu concluir. Tente de novo.' },
  ])('says "$text"', ({ error, text }) => {
    expect(describeError(error)).toBe(text);
  });
});
