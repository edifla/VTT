import { describe, expect, it } from 'vitest';
import { EXISTING_FILES, findBrokenRules } from '../support/lintCode.ts';

describe('coding practices', () => {
  it.each([
    { rule: '@typescript-eslint/no-explicit-any', code: 'export function read(value: any): void { String(value); }' },
    { rule: '@typescript-eslint/no-magic-numbers', code: 'export function isAdult(age: number): boolean { return age > 17; }' },
    { rule: 'eqeqeq', code: 'export function isSame(a: string, b: string): boolean { return a == b; }' },
    { rule: 'no-var', code: 'export function run(): number { var total = 0; return total; }' },
    { rule: 'prefer-const', code: 'export function run(): number { let total = 0; return total; }' },
    { rule: 'func-style', code: 'export const run = (): number => 1;' },
    { rule: 'no-console', code: 'export function run(): void { console.log("hi"); }' },
    { rule: 'no-restricted-properties', code: 'export function run(): string | undefined { return process.env.HOME; }' },
    { rule: '@typescript-eslint/no-floating-promises', code: 'export function run(): void { Promise.resolve(1); }' },
    {
      rule: 'no-nested-ternary',
      code: 'export function sign(n: number): number { return n > 0 ? 1 : n < 0 ? -1 : 0; }',
    },
  ])('enforces $rule', async ({ rule, code }) => {
    const broken = await findBrokenRules(code);

    expect(broken).toContain(rule);
  });

  it('rejects two files that import each other', async () => {
    const codeImportedByServer = "export { app } from './server.js';";

    const broken = await findBrokenRules(codeImportedByServer, 'backend/src/app.ts');

    expect(broken).toEqual(['import-x/no-cycle']);
  });

  it.each([
    { reason: 'is not declared', code: "export { WebSocket } from 'react';", file: EXISTING_FILES.source },
    { reason: 'is not declared, in a type', code: "export type { FC } from 'react';", file: EXISTING_FILES.source },
    { reason: 'is only for development', code: "export { WebSocket } from 'ws';", file: EXISTING_FILES.source },
    { reason: 'is not declared, in a test', code: "export { WebSocket } from 'react';", file: EXISTING_FILES.test },
  ])('rejects a dependency that $reason', async ({ code, file }) => {
    const broken = await findBrokenRules(code, file);

    expect(broken).toContain('import-x/no-extraneous-dependencies');
  });

  it('allows development dependencies in tests, from the package or the repository', async () => {
    const code = "export { WebSocket } from 'ws';\nexport { it } from 'vitest';";

    const broken = await findBrokenRules(code, EXISTING_FILES.test);

    expect(broken).toEqual([]);
  });

  it('ignores comments that try to disable a rule', async () => {
    const code = '/* eslint-disable no-console */\nexport function run(): void { console.log("hi"); }';

    const broken = await findBrokenRules(code);

    expect(broken).toContain('no-console');
  });

  it('allows the console only in the logger', async () => {
    const code = 'export function run(): void { console.log("hi"); }';

    const broken = await findBrokenRules(code, EXISTING_FILES.logger);

    expect(broken).toEqual([]);
  });

  it('allows reading variables only in the environment file', async () => {
    const code = 'export function run(): string | undefined { return process.env.HOME; }';

    const broken = await findBrokenRules(code, EXISTING_FILES.environment);

    expect(broken).toEqual([]);
  });
});
