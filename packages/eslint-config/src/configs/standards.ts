import type { ConfigArray } from 'typescript-eslint';

const LIMITS = { fileLines: 100, functionLines: 30, depth: 3, params: 3 };
const CLEAR_NUMBERS = [-1, 0, 1];

export const standards: ConfigArray = [
  {
    rules: {
      'max-lines': ['error', LIMITS.fileLines],
      'max-lines-per-function': ['error', { max: LIMITS.functionLines, IIFEs: true }],
      'max-depth': ['error', LIMITS.depth],
      'max-params': ['error', LIMITS.params],
      'no-else-return': ['error', { allowElseIf: false }],
      'no-console': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: 'error',
      'no-nested-ternary': 'error',
      'prefer-arrow-callback': 'error',
      'func-style': ['error', 'declaration'],
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'Read variables only in config/environment.ts.' },
      ],
      '@typescript-eslint/no-magic-numbers': [
        'error',
        { ignore: CLEAR_NUMBERS, ignoreTypeIndexes: true, ignoreReadonlyClassProperties: true },
      ],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
];
