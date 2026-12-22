import { parseArgs } from 'node:util';
import type { BenchmarkOptions } from '../src/types/BenchmarkOptions.ts';

const DEFAULT_SECONDS = '30';

export function readOptions(args: string[]): BenchmarkOptions {
  const { values } = parseArgs({
    args,
    options: {
      seconds: { type: 'string', default: DEFAULT_SECONDS },
      browser: { type: 'string' },
      headless: { type: 'boolean', default: false },
    },
  });
  const seconds = Number(values.seconds);
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error('--seconds must be a number above 0');
  return { seconds, browser: values.browser, isHeadless: values.headless };
}
