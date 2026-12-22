import { describe, expect, it } from 'vitest';
import { readOptions } from '../../scripts/options.ts';

describe('readOptions', () => {
  it('measures for 30 seconds in a visible browser by default', () => {
    const options = readOptions([]);

    expect(options).toEqual({ seconds: 30, browser: undefined, isHeadless: false });
  });

  it('reads the options of the command', () => {
    const options = readOptions(['--seconds=5', '--headless', '--browser=C:\\Chrome\\chrome.exe']);

    expect(options).toEqual({ seconds: 5, browser: 'C:\\Chrome\\chrome.exe', isHeadless: true });
  });

  it.each(['0', '-1', 'abc', '', 'Infinity'])('refuses "%s" as the number of seconds', (seconds) => {
    const read = () => readOptions([`--seconds=${seconds}`]);

    expect(read).toThrow('--seconds must be a number above 0');
  });
});
