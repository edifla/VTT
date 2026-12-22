import { defaultClientConditions, defaultServerConditions } from 'vite';

const SOURCE_CONDITION = '@vtt/source';
const BUNDLER_CONDITION = 'module';
const nodeConditions = defaultServerConditions.filter((condition) => condition !== BUNDLER_CONDITION);

export const sourceConditions = {
  resolve: { conditions: [SOURCE_CONDITION, ...defaultClientConditions] },
  ssr: { resolve: { conditions: [SOURCE_CONDITION, ...nodeConditions] } },
};
