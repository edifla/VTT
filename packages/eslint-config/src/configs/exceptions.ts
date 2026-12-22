import type { ConfigArray } from 'typescript-eslint';
import { maxTestLines } from '../rules/maxTestLines.ts';

const TEST_FILES = ['**/tests/**/*.{ts,tsx}'];

export const exceptions: ConfigArray = [
  {
    files: ['**/*.ts'],
    ignores: TEST_FILES,
    rules: { '@typescript-eslint/explicit-module-boundary-types': 'error' },
  },
  { files: ['backend/src/config/logger.ts'], rules: { 'no-console': 'off' } },
  { files: ['backend/src/config/environment.ts'], rules: { 'no-restricted-properties': 'off' } },
  {
    files: TEST_FILES,
    plugins: { vtt: { rules: { 'max-test-lines': maxTestLines } } },
    rules: {
      'max-lines-per-function': 'off',
      'func-style': ['error', 'declaration', { allowArrowFunctions: true }],
      'vtt/max-test-lines': 'error',
      '@typescript-eslint/no-magic-numbers': 'off',
    },
  },
];
