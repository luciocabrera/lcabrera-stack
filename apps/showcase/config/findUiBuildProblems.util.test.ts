import { describe, expect, it } from 'vite-plus/test';

import type { CompilerReport } from './uiBuild.types.ts';

import { findUiBuildProblems } from './findUiBuildProblems.util.ts';

const COMPILED: CompilerReport = {
  app: { compiled: 3, total: 5 },
  chunks: [{ cacheMarks: 2, fileName: 'assets/a.js' }],
  ui: { compiled: 4, total: 9 },
};
const UNCOMPILED: CompilerReport = {
  ...COMPILED,
  ui: { compiled: 0, total: 9 },
};

const servedCacheMarks = () => 2;

describe('findUiBuildProblems', () => {
  it.each([
    { form: 'compiled', report: COMPILED },
    { form: 'uncompiled', report: UNCOMPILED },
  ] as const)('accepts a $form build', ({ form, report }) => {
    expect(
      findUiBuildProblems({ form, report, servedCacheMarks }),
    ).toStrictEqual([]);
  });

  it('refuses a compiled ui in the uncompiled run', () => {
    expect(
      findUiBuildProblems({
        form: 'uncompiled',
        report: COMPILED,
        servedCacheMarks,
      }),
    ).toStrictEqual(['4 of the 9 ui modules have a compiler cache']);
  });

  it('refuses an uncompiled ui in the compiled run', () => {
    expect(
      findUiBuildProblems({
        form: 'compiled',
        report: UNCOMPILED,
        servedCacheMarks,
      }),
    ).toStrictEqual(['none of the 9 ui modules has a compiler cache']);
  });

  it('refuses a build with no ui module or with an uncompiled application', () => {
    expect(
      findUiBuildProblems({
        form: 'uncompiled',
        report: {
          ...UNCOMPILED,
          app: { compiled: 0, total: 5 },
          ui: { compiled: 0, total: 0 },
        },
        servedCacheMarks,
      }),
    ).toStrictEqual([
      'no module of packages/ui/src is in the build',
      "none of the application's own modules has a compiler cache",
    ]);
  });

  it.each([undefined, 0, 3])(
    'refuses a served file with %s marks where the report has 2',
    (marks) => {
      expect(
        findUiBuildProblems({
          form: 'uncompiled',
          report: UNCOMPILED,
          servedCacheMarks: () => marks,
        }),
      ).toStrictEqual([
        'assets/a.js is missing or is not the file the report describes',
      ]);
    },
  );
});
