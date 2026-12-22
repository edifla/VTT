import { describe, expect, it } from 'vitest';
import { EXISTING_FILES, findBrokenRules } from '../support/lintCode.ts';

function repeatLine(line: string, count: number): string {
  return Array.from({ length: count }, () => line).join('\n');
}

function createFunction(lines: number): string {
  return `export function run(log: () => void): void {\n${repeatLine('  log();', lines - 2)}\n}\n`;
}

function createTest(lines: number): string {
  const body = repeatLine('    String();', lines - 2);
  return `import { describe, it } from 'vitest';\ndescribe('group', () => {\n  it('works', () => {\n${body}\n  });\n});\n`;
}

describe('size limits', () => {
  it('accepts a file with 100 lines and rejects one with 101', async () => {
    const line = 'export {};';

    const allowed = await findBrokenRules(repeatLine(line, 100));
    const rejected = await findBrokenRules(repeatLine(line, 101));

    expect(allowed).not.toContain('max-lines');
    expect(rejected).toContain('max-lines');
  });

  it('accepts a function with 30 lines and rejects one with 31', async () => {
    const allowed = await findBrokenRules(createFunction(30));
    const rejected = await findBrokenRules(createFunction(31));

    expect(allowed).toEqual([]);
    expect(rejected).toEqual(['max-lines-per-function']);
  });

  it('limits each test to 30 lines, but not the group around it', async () => {
    const allowed = await findBrokenRules(createTest(30), EXISTING_FILES.test);
    const rejected = await findBrokenRules(createTest(31), EXISTING_FILES.test);

    expect(allowed).toEqual([]);
    expect(rejected).toEqual(['vtt/max-test-lines']);
  });

  it('limits helper functions in tests to 30 lines', async () => {
    const broken = await findBrokenRules(createFunction(31), EXISTING_FILES.test);

    expect(broken).toEqual(['vtt/max-test-lines']);
  });

  it('rejects a fourth parameter', async () => {
    const code = 'export function add(a: number, b: number, c: number, d: number): number { return a + b + c + d; }';

    const broken = await findBrokenRules(code);

    expect(broken).toEqual(['max-params']);
  });

  it('rejects a fourth nested level', async () => {
    const code = `export function run(a: boolean, log: () => void): void {
      if (a) { log(); if (a) { log(); if (a) { log(); if (a) { log(); } } } }
    }`;

    const broken = await findBrokenRules(code);

    expect(broken).toContain('max-depth');
  });
});
