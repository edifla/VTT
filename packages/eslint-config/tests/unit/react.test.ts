import { describe, expect, it } from 'vitest';
import { EXISTING_FILES, findBrokenRules } from '../support/lintCode.ts';

describe('React practices', () => {
  it.each([
    {
      rule: 'react/jsx-props-no-spreading',
      code: 'export function Title(props: { id: string }) { return <h1 {...props}>VTT</h1>; }',
    },
    { rule: 'jsx-a11y/alt-text', code: 'export function Map() { return <img src="map.png" />; }' },
    {
      rule: 'react-hooks/rules-of-hooks',
      code: 'import { useState } from "react";\nexport function Map({ on }: { on: boolean }) { if (on) useState(0); return null; }',
    },
  ])('enforces $rule', async ({ rule, code }) => {
    const broken = await findBrokenRules(code, EXISTING_FILES.component);

    expect(broken).toContain(rule);
  });
});
