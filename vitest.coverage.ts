const MINIMUM_COVERAGE = 80;

export const coverage = {
  provider: 'v8' as const,
  include: ['src/**/*.{ts,tsx}'],
  thresholds: {
    lines: MINIMUM_COVERAGE,
    functions: MINIMUM_COVERAGE,
    branches: MINIMUM_COVERAGE,
    statements: MINIMUM_COVERAGE,
  },
};
