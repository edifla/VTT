import { describe, expect, it } from 'vitest';
import { parseEnvironment } from '../../src/config/environment.js';

describe('parseEnvironment', () => {
  it('uses the default port when none is set', () => {
    const variables = {};

    const environment = parseEnvironment(variables);

    expect(environment.port).toBe(3000);
  });

  it.each(['1', '8080', '65535'])('accepts port %s', (value) => {
    const variables = { PORT: value };

    const environment = parseEnvironment(variables);

    expect(environment.port).toBe(Number(value));
  });

  it.each(['', '0', '65536', '80.5', 'abc'])('rejects "%s" as a port', (value) => {
    const variables = { PORT: value };

    const parse = () => parseEnvironment(variables);

    expect(parse).toThrow(/PORT must be an integer/);
  });
});
