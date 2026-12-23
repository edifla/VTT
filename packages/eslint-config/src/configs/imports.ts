import { createTypeScriptImportResolver, defaultConditionNames } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import type { ConfigArray } from 'typescript-eslint';

const SOURCE_CONDITION = '@vtt/source';

export const packageResolver = createTypeScriptImportResolver({
  conditionNames: [SOURCE_CONDITION, ...defaultConditionNames],
});

export const imports: ConfigArray = [
  {
    plugins: { 'import-x': importX },
    settings: {
      'import-x/extensions': ['.ts', '.tsx', '.js'],
      'import-x/parsers': { '@typescript-eslint/parser': ['.ts', '.tsx'] },
      'import-x/resolver-next': [packageResolver],
    },
    rules: {
      'import-x/no-cycle': 'error',
      'import-x/no-self-import': 'error',
      'import-x/no-duplicates': 'error',
    },
  },
];
