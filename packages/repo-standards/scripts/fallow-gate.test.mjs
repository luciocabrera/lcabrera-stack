import { describe, expect, it } from 'vite-plus/test';

import {
  ANALYSES,
  binOf,
  COULD_NOT_RUN,
  fallowArgs,
  gateExit,
  isStyleModule,
  mutationArgs,
  mutationRoots,
  NEEDS_BASE,
  sourceFiles,
  toRepoPath,
  verdictSource,
} from './fallow-gate.mjs';

describe('ANALYSES', () => {
  it('names every analysis the gate runs, sorted', () => {
    expect(ANALYSES).toEqual([
      'architecture',
      'coverage-gaps',
      'guard',
      'mutation',
      'security',
      'similar-code',
      'suppressions',
    ]);
  });

  it('asks for a merge base only where the changed lines are gated', () => {
    expect(NEEDS_BASE).toEqual(
      new Set(['coverage-gaps', 'mutation', 'security']),
    );
  });
});

describe('verdictSource', () => {
  it.each([
    ['architecture', 'exit-code'],
    ['guard', 'exit-code'],
    ['security', 'exit-code'],
    ['coverage-gaps', 'report'],
    ['similar-code', 'report'],
    ['suppressions', 'report'],
    ['mutation', 'mutation'],
  ])('%s is judged by its %s', (analysis, source) => {
    expect(verdictSource(analysis)).toBe(source);
  });
});

describe('toRepoPath', () => {
  it('makes an absolute path relative to the root', () => {
    expect(toRepoPath({ file: '/repo/packages/a/b.ts', root: '/repo' })).toBe(
      'packages/a/b.ts',
    );
  });

  it('keeps a path that is already relative', () => {
    expect(toRepoPath({ file: 'packages/a/b.ts', root: '/repo' })).toBe(
      'packages/a/b.ts',
    );
  });
});

describe('sourceFiles', () => {
  it('keeps the files fallow analyses, once each, sorted', () => {
    expect(
      sourceFiles([
        'b.tsx',
        'a.ts',
        'README.md',
        'a.ts',
        'c.mjs',
        'd.cjs',
        'e.mts',
        'f.cts',
        'g.jsx',
        'h.js',
        'i.vue',
        'j.svelte',
        'k.astro',
        'package.json',
        'styles.css',
      ]),
    ).toEqual([
      'a.ts',
      'b.tsx',
      'c.mjs',
      'd.cjs',
      'e.mts',
      'f.cts',
      'g.jsx',
      'h.js',
      'i.vue',
      'j.svelte',
      'k.astro',
    ]);
  });

  it('reads the extension at the end of the name only', () => {
    expect(sourceFiles(['a.ts.md', 'a.tsx.snap'])).toEqual([]);
  });
});

describe('fallowArgs', () => {
  const files = ['a.ts', 'b.tsx'];

  it('scopes architecture to the files', () => {
    expect(fallowArgs({ analysis: 'architecture', files })).toEqual([
      'architecture',
      '--quiet',
      '--file',
      'a.ts',
      '--file',
      'b.tsx',
    ]);
  });

  it('hands guard the files as arguments', () => {
    expect(fallowArgs({ analysis: 'guard', files })).toEqual([
      'guard',
      '--quiet',
      'a.ts',
      'b.tsx',
    ]);
  });

  it('gates security on the lines changed since the base', () => {
    expect(fallowArgs({ analysis: 'security', base: 'abc', files })).toEqual([
      'security',
      '--quiet',
      '--gate',
      'new',
      '--changed-since',
      'abc',
    ]);
  });

  it('reads coverage gaps as JSON, filtered later', () => {
    expect(fallowArgs({ analysis: 'coverage-gaps', files })).toEqual([
      'health',
      '--coverage-gaps',
      '--format',
      'json',
      '--quiet',
    ]);
  });

  it.each(['similar-code', 'suppressions'])(
    'reads %s as JSON for the files',
    (analysis) => {
      expect(fallowArgs({ analysis, files })).toEqual([
        analysis,
        '--format',
        'json',
        '--quiet',
        '--file',
        'a.ts',
        '--file',
        'b.tsx',
      ]);
    },
  );

  it('refuses mutation, which runs once per root', () => {
    expect(() => fallowArgs({ analysis: 'mutation', files })).toThrow(
      'no single fallow invocation for "mutation"',
    );
  });
});

describe('mutationArgs', () => {
  const scope = {
    base: 'abc',
    diffFile: '/tmp/x.diff',
    root: 'packages/utils',
  };
  const scopeArgs = [
    'mutation',
    '--root',
    'packages/utils',
    '--changed-since',
    'abc',
    '--diff-file',
    '/tmp/x.diff',
    '--allow-dirty',
    '--quiet',
  ];

  it.each([
    { coverage: ['--min-coverage', '100'], requiresCoverage: true },
    { coverage: [], requiresCoverage: false },
  ])(
    'demands a full score, and full coverage when asked ($requiresCoverage)',
    ({ coverage, requiresCoverage }) => {
      expect(mutationArgs({ ...scope, requiresCoverage })).toEqual([
        ...scopeArgs,
        '--min-score',
        '100',
        ...coverage,
        '--typecheck',
        '--setup-timeout',
        '30m',
      ]);
    },
  );

  it('passes a setup timeout it is given in place of the default', () => {
    expect(mutationArgs({ ...scope, setupTimeout: '45m' }).at(-1)).toBe('45m');
  });
});

describe('mutationRoots', () => {
  it('groups files under the workspace that owns them', () => {
    expect(
      mutationRoots({
        files: [
          'packages/ui/src/a.ts',
          'packages/ui-kit/src/b.ts',
          'packages/ui/src/c.ts',
        ],
        workspaceDirs: ['packages/ui', 'packages/ui-kit'],
      }),
    ).toEqual({
      outside: [],
      roots: [
        {
          files: ['packages/ui/src/a.ts', 'packages/ui/src/c.ts'],
          root: 'packages/ui',
        },
        { files: ['packages/ui-kit/src/b.ts'], root: 'packages/ui-kit' },
      ],
    });
  });

  it('prefers the deepest workspace when two contain the file', () => {
    expect(
      mutationRoots({
        files: ['packages/outer/inner/src/a.ts'],
        workspaceDirs: ['packages/outer', 'packages/outer/inner'],
      }).roots,
    ).toEqual([
      {
        files: ['packages/outer/inner/src/a.ts'],
        root: 'packages/outer/inner',
      },
    ]);
  });

  it('keeps every file outside the workspaces for the repository-root run', () => {
    expect(
      mutationRoots({
        files: ['scripts/lib/a.mjs', 'evals/b.mjs', 'vite.config.ts'],
        workspaceDirs: ['packages/ui'],
      }),
    ).toEqual({
      outside: ['scripts/lib/a.mjs', 'evals/b.mjs', 'vite.config.ts'],
      roots: [],
    });
  });

  it('sends everything to the repository root in a repository with no workspaces', () => {
    expect(mutationRoots({ files: ['src/a.mjs'], workspaceDirs: [] })).toEqual({
      outside: ['src/a.mjs'],
      roots: [],
    });
  });
});

describe('isStyleModule', () => {
  it.each([
    ['packages/ui/src/Button/Button.stylex.ts', true],
    ['packages/ui/src/tokens.stylex.ts', true],
    ['packages/ui/src/Button/Button.tsx', false],
    ['packages/ui/src/stylex.ts', false],
    ['packages/ui/src/Button/Button.stylex.tsx', false],
    ['packages/ui/src/Button/Button.stylex.test.ts', false],
  ])('%s is a style module: %s', (file, expected) => {
    expect(isStyleModule(file)).toBe(expected);
  });
});

describe('binOf', () => {
  it('reads a named bin from a bin map', () => {
    expect(
      binOf({
        manifest: { bin: { fallow: 'bin/fallow', other: 'bin/other' } },
        name: 'fallow',
      }),
    ).toBe('bin/fallow');
  });

  it('reads a bin given as a single path', () => {
    expect(binOf({ manifest: { bin: 'cli.js' }, name: 'fallow' })).toBe(
      'cli.js',
    );
  });

  it('finds nothing in a manifest without a bin', () => {
    expect(binOf({ manifest: {}, name: 'fallow' })).toBeUndefined();
  });
});

describe('gateExit', () => {
  it('reads could-not-run as a code fallow never uses', () => {
    expect(COULD_NOT_RUN).toBe(4);
  });

  it.each([
    ['architecture', 0, 0],
    ['architecture', 1, 1],
    ['architecture', 2, COULD_NOT_RUN],
    ['security', 8, 8],
    ['security', 1, COULD_NOT_RUN],
    ['security', 2, COULD_NOT_RUN],
    ['mutation', 1, 1],
    ['mutation', 2, COULD_NOT_RUN],
    ['guard', 1, COULD_NOT_RUN],
    ['architecture', null, COULD_NOT_RUN],
  ])('%s exiting %s gates as %s', (analysis, status, expected) => {
    expect(gateExit({ analysis, status })).toBe(expected);
  });
});
