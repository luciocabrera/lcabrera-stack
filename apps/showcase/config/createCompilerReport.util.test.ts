import { describe, expect, it } from 'vite-plus/test';

import { createCompilerReport } from './createCompilerReport.util.ts';

const APP = '/repo/apps/showcase/src/root.tsx';
const UI = '/repo/packages/ui/src/components/Button/Button.component.tsx';
const UI_PLAIN = '/repo/packages/ui/src/constants/app.constants.ts';
const RUNTIME = '/repo/node_modules/react/compiler-runtime.js';

const reportOf = (imports: Readonly<Record<string, readonly string[]>>) =>
  createCompilerReport({
    chunks: [{ cacheMarks: 1, fileName: 'a.js' }],
    importsOf: (id) => imports[id] ?? [],
    moduleIds: [APP, UI, UI_PLAIN, RUNTIME],
  });

describe('createCompilerReport', () => {
  it('counts the compiled modules of each owner', () => {
    expect(reportOf({ [APP]: [RUNTIME], [UI]: [RUNTIME] })).toStrictEqual({
      app: { compiled: 1, total: 1 },
      chunks: [{ cacheMarks: 1, fileName: 'a.js' }],
      ui: { compiled: 1, total: 2 },
    });
  });

  it('reads the external runtime of a server build', () => {
    expect(reportOf({ [UI]: ['react/compiler-runtime'] }).ui.compiled).toBe(1);
  });

  it.each([
    'react',
    '/repo/node_modules/react/jsx-runtime.js',
    'preact/compiler-runtime',
    'react/compiler-runtime.json',
  ])('does not take %s for the runtime', (imported) => {
    expect(reportOf({ [UI]: [imported] }).ui.compiled).toBe(0);
  });
});
