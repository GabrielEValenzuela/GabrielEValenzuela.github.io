import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        // Browser-only and wiring code is exercised end to end (npm run e2e).
        'src/ui/petri/animate.ts',
        'src/composition/**',
        'src/pages/**',
      ],
      reporter: ['text-summary', 'text'],
      // Fail CI if coverage drops below today's level.
      thresholds: { statements: 95, branches: 85, functions: 95, lines: 95 },
    },
  },
});
