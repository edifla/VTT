import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import type { ConfigArray } from 'typescript-eslint';

export const react: ConfigArray = [
  {
    files: ['frontend/**/*.{ts,tsx}'],
    plugins: { react: reactPlugin, 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
    settings: { react: { version: 'detect' } },
    rules: {
      ...jsxA11y.flatConfigs.strict.rules,
      ...reactHooks.configs.recommended.rules,
      'react/jsx-props-no-spreading': 'error',
      'react/jsx-key': 'error',
      'react/no-array-index-key': 'error',
      'react/button-has-type': 'error',
      'react/no-danger': 'error',
    },
  },
];
