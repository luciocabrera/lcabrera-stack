import { createPackConfig } from '@lcabrera/vite-config/pack';
import { VITEST_COVERAGE_FLAGS } from '@lcabrera/vite-config/run';
import { defineConfig } from 'vite-plus';

const packConfig = createPackConfig();

export default defineConfig({
  pack: {
    ...packConfig,
    entry: [...packConfig.entry, '!src/testing/**'],
  },
  run: {
    tasks: {
      test: {
        cache: false,
        command: 'vp test run',
      },
      'test:coverage': {
        cache: false,
        command: `vp test run ${VITEST_COVERAGE_FLAGS} --exclude '**/*.integration.test.ts'`,
      },
    },
  },
});
