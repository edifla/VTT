import { defaultClientConditions, defaultServerConditions } from 'vite';

const SOURCE_CONDITION = '@vtt/source';

export const sourceConditions = {
  resolve: { conditions: [SOURCE_CONDITION, ...defaultClientConditions] },
  ssr: { resolve: { conditions: [SOURCE_CONDITION, ...defaultServerConditions] } },
};
