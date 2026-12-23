import { describe, expect, it } from 'vitest';
import { isSameOrigin } from '../../../src/sockets/origin.js';

describe('isSameOrigin', () => {
  it.each([
    { origin: 'http://localhost:3000', host: 'localhost:3000' },
    { origin: 'http://192.168.0.9:3000', host: '192.168.0.9:3000' },
    { origin: 'https://mesa.example.com', host: 'Mesa.example.com' },
  ])('accepts $origin on $host', (headers) => {
    expect(isSameOrigin(headers)).toBe(true);
  });

  it.each([
    { origin: 'http://evil.example', host: 'localhost:3000' },
    { origin: 'http://localhost:5000', host: 'localhost:3000' },
    { origin: 'http://localhost:3000.evil.example', host: 'localhost:3000' },
    { origin: 'http://localhost:3000@evil.example', host: 'localhost:3000' },
    { origin: 'null', host: 'localhost:3000' },
    { origin: '', host: '' },
    { host: 'localhost:3000' },
    {},
  ])('refuses %o', (headers) => {
    expect(isSameOrigin(headers)).toBe(false);
  });
});
