import { describe, expect, it } from 'vite-plus/test';

import {
  buildPublishExports,
  collectTargets,
  diffSubpaths,
  isBuiltPublicPackage,
  isPublishedTargetCorrect,
  isSourceTarget,
  packedSurfaceProblems,
  toBuiltPaths,
} from './publish-surface.mjs';

// The invariant these assertions defend: what consumers install must match what
// the source tree develops against. `exports` points at `src` so no workspace
// has to build before it can typecheck; `publishConfig.exports` points at
// `dist` because Node refuses to strip types under `node_modules`. Only the
// first map is ever exercised in-tree, so drift in the second is invisible
// until someone installs the package.
//
// That a given repository still satisfies these rules is asserted where the
// repository is — `scripts/lib/publish-wiring.test.mjs` here.

describe('toBuiltPaths', () => {
  it('rewrites a source target onto its built pair', () => {
    expect(toBuiltPaths('./src/arrays/merge-arrays.util.ts')).toEqual({
      default: './dist/arrays/merge-arrays.util.mjs',
      types: './dist/arrays/merge-arrays.util.d.mts',
    });
  });

  it('handles .tsx sources', () => {
    expect(toBuiltPaths('./src/entry/handler.tsx').default).toBe(
      './dist/entry/handler.mjs',
    );
  });

  it('handles a .mjs source, which builds like any other entry', () => {
    expect(toBuiltPaths('./src/eslint.custom-rules.shared.config.mjs')).toEqual(
      {
        default: './dist/eslint.custom-rules.shared.config.mjs',
        types: './dist/eslint.custom-rules.shared.config.d.mts',
      },
    );
  });

  it('only rewrites a leading ./src/, never a nested one', () => {
    expect(toBuiltPaths('./src/db/src-helpers/parse.util.ts').default).toBe(
      './dist/db/src-helpers/parse.util.mjs',
    );
  });

  it('writes types before default, the order a resolver reads', () => {
    expect(Object.keys(toBuiltPaths('./src/index.ts'))).toEqual([
      'types',
      'default',
    ]);
  });
});

describe('isBuiltPublicPackage', () => {
  it('requires both a build script and public access', () => {
    const built = {
      publishConfig: { access: 'public' },
      scripts: { build: 'vp pack' },
    };

    expect(isBuiltPublicPackage(built)).toBe(true);
    expect(isBuiltPublicPackage({ ...built, scripts: {} })).toBe(false);
    expect(isBuiltPublicPackage({ ...built, publishConfig: {} })).toBe(false);
    expect(isBuiltPublicPackage({})).toBe(false);
  });
});

describe('diffSubpaths', () => {
  it('reports a subpath missing from the published map', () => {
    expect(
      diffSubpaths({ published: ['./a'], source: ['./a', './b'] }),
    ).toEqual({ extra: [], missing: ['./b'] });
  });

  it('reports a published subpath that no longer exists in source', () => {
    expect(
      diffSubpaths({ published: ['./a', './gone'], source: ['./a'] }),
    ).toEqual({ extra: ['./gone'], missing: [] });
  });
});

describe('isPublishedTargetCorrect', () => {
  const sourceTarget = './src/x.util.ts';

  it('accepts the exact built pair', () => {
    expect(
      isPublishedTargetCorrect({
        published: toBuiltPaths(sourceTarget),
        sourceTarget,
      }),
    ).toBe(true);
  });

  it('rejects a published entry with no types', () => {
    expect(
      isPublishedTargetCorrect({
        published: { default: './dist/x.util.mjs' },
        sourceTarget,
      }),
    ).toBe(false);
  });

  it('rejects an entry still pointing at source', () => {
    expect(
      isPublishedTargetCorrect({
        published: { default: sourceTarget, types: sourceTarget },
        sourceTarget,
      }),
    ).toBe(false);
  });
});

describe('buildPublishExports', () => {
  it('maps every subpath and preserves order', () => {
    const built = buildPublishExports(
      Object.fromEntries([
        ['./b', './src/b.util.ts'],
        ['./a', './src/a.util.ts'],
      ]),
    );

    expect(Object.keys(built)).toEqual(['./b', './a']);
    expect(built['./a'].types).toBe('./dist/a.util.d.mts');
  });

  it.each([null, undefined])('maps %s exports to none', (exports_) => {
    expect(buildPublishExports(exports_)).toEqual({});
  });
});

describe('collectTargets', () => {
  it('flattens nested export conditions', () => {
    expect(
      collectTargets({
        import: { default: './dist/x.mjs', types: './dist/x.d.mts' },
        require: './dist/x.cjs',
      }),
    ).toEqual(['./dist/x.mjs', './dist/x.d.mts', './dist/x.cjs']);
  });
});

describe('isSourceTarget', () => {
  it('flags what a consumer cannot load from node_modules', () => {
    expect(isSourceTarget('./src/x.util.ts')).toBe(true);
    expect(isSourceTarget('./dist/x.util.d.mts')).toBe(false);
    expect(isSourceTarget('./dist/x.util.mjs')).toBe(false);
  });
});

describe('packedSurfaceProblems', () => {
  const sourceExports = { './x.util': './src/x.util.ts' };
  const files = ['package.json', 'dist/x.util.mjs', 'dist/x.util.d.mts'];
  const label = 'packages/example';
  const sourceFiles = ['x.util.ts'];

  it('accepts a tarball whose exports point at files it contains', () => {
    expect(
      packedSurfaceProblems({
        files,
        label,
        packedExports: {
          './x.util': {
            default: './dist/x.util.mjs',
            types: './dist/x.util.d.mts',
          },
        },
        sourceExports,
        sourceFiles,
      }),
    ).toEqual([]);
  });

  it('rejects a tarball still exporting TypeScript source', () => {
    expect(
      packedSurfaceProblems({
        files: [...files, 'src/x.util.ts'],
        label,
        packedExports: sourceExports,
        sourceExports,
        sourceFiles,
      }).join('\n'),
    ).toContain('ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING');
  });

  it('rejects a target the tarball does not contain', () => {
    expect(
      packedSurfaceProblems({
        files: ['package.json', 'dist/x.util.d.mts'],
        label,
        packedExports: {
          './x.util': {
            default: './dist/x.util.mjs',
            types: './dist/x.util.d.mts',
          },
        },
        sourceExports,
        sourceFiles,
      }).join('\n'),
    ).toContain('not in the tarball');
  });

  it('rejects a subpath missing from the packed exports', () => {
    expect(
      packedSurfaceProblems({
        files,
        label,
        packedExports: {},
        sourceExports,
        sourceFiles,
      }).join('\n'),
    ).toContain('absent from the packed tarball');
  });

  const builtExports = {
    './x.util': {
      default: './dist/x.util.mjs',
      types: './dist/x.util.d.mts',
    },
  };

  const surfaceOf = (overrides) =>
    packedSurfaceProblems({
      files,
      label,
      packedExports: builtExports,
      sourceExports,
      sourceFiles,
      ...overrides,
    });

  it('names every module that ships without its declaration, exported or not', () => {
    expect(
      surfaceOf({
        files: [...files, 'dist/db/a.util.mjs', 'dist/view.mjs'],
        sourceFiles: [...sourceFiles, 'db/a.util.ts', 'view.tsx'],
      }),
    ).toEqual([
      expect.stringContaining(
        '2 module(s): dist/db/a.util.d.mts, dist/view.d.mts.',
      ),
    ]);
  });

  it('accepts a shared chunk, which has no source file and no declaration', () => {
    expect(surfaceOf({ files: [...files, 'dist/chunk-B1x2.mjs'] })).toEqual([]);
  });

  it('accepts a source file the build leaves out, such as a test', () => {
    expect(
      surfaceOf({
        sourceFiles: [...sourceFiles, 'x.util.test.ts', 'env.d.ts', 'db'],
      }),
    ).toEqual([]);
  });

  it('rejects a tarball carrying a dependency the build inlined', () => {
    const inlined = [
      'dist/node_modules/.pnpm/vitest@5.0.0/node_modules/vitest/dist/index.mjs',
      'dist/node_modules/.pnpm/expect-type@1.0.0/node_modules/expect-type/dist/index.mjs',
    ];

    expect(
      packedSurfaceProblems({
        files: [...files, 'dist/node_modules-shim.mjs', ...inlined],
        label,
        packedExports: builtExports,
        sourceExports,
        sourceFiles,
      }),
    ).toEqual([
      expect.stringContaining(
        `${label}: the packed tarball holds 2 file(s) under a node_modules directory, starting with ${inlined[0]}.`,
      ),
    ]);
  });

  it('rejects a node_modules directory at the tarball root', () => {
    expect(
      packedSurfaceProblems({
        files: [...files, 'node_modules/dep/index.mjs'],
        label,
        packedExports: builtExports,
        sourceExports,
        sourceFiles,
      }).join('\n'),
    ).toContain('starting with node_modules/dep/index.mjs.');
  });

  it.each([null, undefined])(
    'reads %s packed exports as a tarball exporting nothing',
    (packedExports) => {
      expect(
        packedSurfaceProblems({ files, label, packedExports, sourceExports }),
      ).toEqual(
        packedSurfaceProblems({
          files,
          label,
          packedExports: {},
          sourceExports,
        }),
      );
    },
  );

  it.each([null, undefined])(
    'reads %s source exports as a package exporting nothing',
    (sourceExports_) => {
      expect(
        packedSurfaceProblems({
          files,
          label,
          packedExports: sourceExports,
          sourceExports: sourceExports_,
        }).join('\n'),
      ).toContain('which `exports` no longer has');
    },
  );
});
