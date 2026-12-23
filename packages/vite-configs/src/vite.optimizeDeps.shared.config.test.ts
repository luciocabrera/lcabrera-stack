import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vite-plus/test';

import { toGlobPath } from './toGlobPath.util.ts';
import { createSourceLibraryOptimizeDepsConfig } from './vite.optimizeDeps.shared.config.ts';

const LIBRARY = '@lcabrera/ui';
const LIBRARY_ROOT = join(import.meta.dirname, '..', '..', 'ui');
const LIBRARY_SOURCE = toGlobPath(join(LIBRARY_ROOT, 'src'));
const LIBRARY_APP_URL = pathToFileURL(
  join(LIBRARY_ROOT, 'vite.config.ts'),
).href;
const LIBRARY_APP_GLOB = toGlobPath(LIBRARY_ROOT);
const OWN_URL = pathToFileURL(
  join(import.meta.dirname, '..', 'vite.config.ts'),
).href;

describe('createSourceLibraryOptimizeDepsConfig', () => {
  it('scans the app pages and the library main entry, and pre-bundles what the compilers inject', () => {
    expect(
      createSourceLibraryOptimizeDepsConfig({
        appRootUrl: LIBRARY_APP_URL,
        libraries: [{ name: LIBRARY }],
      }),
    ).toStrictEqual({
      optimizeDeps: {
        entries: [
          `${LIBRARY_APP_GLOB}/src/**/*.tsx`,
          `!${LIBRARY_APP_GLOB}/src/root.tsx`,
          `!${LIBRARY_APP_GLOB}/src/**/*.server.*`,
          `!${LIBRARY_APP_GLOB}/src/**/*.{test,spec,stories}.*`,
          `${LIBRARY_SOURCE}/public-api.ts`,
          `!${LIBRARY_SOURCE}/**/*.server.*`,
          `!${LIBRARY_SOURCE}/**/*.{test,spec,stories}.*`,
        ],
        exclude: [LIBRARY],
        include: ['@stylexjs/stylex', 'react/compiler-runtime'],
      },
    });
  });

  it('resolves a library from the app location, which this package cannot resolve it from', () => {
    expect(() =>
      createSourceLibraryOptimizeDepsConfig({
        appRootUrl: OWN_URL,
        libraries: [{ name: LIBRARY }],
      }),
    ).toThrow(`Cannot find module '${LIBRARY}'`);
  });

  it('escapes glob syntax in the app path, so the scan reads it literally', () => {
    const { entries } = createSourceLibraryOptimizeDepsConfig({
      appDirectory: 'src (copy)',
      appRootUrl: OWN_URL,
      libraries: [],
    }).optimizeDeps;

    expect(entries[0]).toBe(
      String.raw`${toGlobPath(join(import.meta.dirname, '..'))}/src \(copy\)/**/*.tsx`,
    );
  });

  it('reads library entries as globs under the folder of its main entry, still without server-only, test or story files', () => {
    const { entries } = createSourceLibraryOptimizeDepsConfig({
      appRootUrl: LIBRARY_APP_URL,
      libraries: [
        { entries: ['components/**/*.tsx', 'hooks/*.ts'], name: LIBRARY },
      ],
    }).optimizeDeps;

    expect(entries.slice(4)).toStrictEqual([
      `${LIBRARY_SOURCE}/components/**/*.tsx`,
      `${LIBRARY_SOURCE}/hooks/*.ts`,
      `!${LIBRARY_SOURCE}/**/*.server.*`,
      `!${LIBRARY_SOURCE}/**/*.{test,spec,stories}.*`,
    ]);
  });

  it('takes the app directory and root route the router is configured with', () => {
    const { entries } = createSourceLibraryOptimizeDepsConfig({
      appDirectory: 'app',
      appRootUrl: LIBRARY_APP_URL,
      libraries: [],
      rootRouteFile: 'root.jsx',
    }).optimizeDeps;

    expect(entries).toStrictEqual([
      `${LIBRARY_APP_GLOB}/app/**/*.tsx`,
      `!${LIBRARY_APP_GLOB}/app/root.jsx`,
      `!${LIBRARY_APP_GLOB}/app/**/*.server.*`,
      `!${LIBRARY_APP_GLOB}/app/**/*.{test,spec,stories}.*`,
    ]);
  });

  it('appends the app own entries, exclusions and includes after the defaults', () => {
    const { optimizeDeps } = createSourceLibraryOptimizeDepsConfig({
      appRootUrl: LIBRARY_APP_URL,
      entries: ['scripts/preview.tsx', '!src/legacy/**'],
      exclude: ['linked-lib'],
      include: ['zod'],
      libraries: [{ name: LIBRARY }],
    });

    expect(optimizeDeps.entries.slice(-2)).toStrictEqual([
      'scripts/preview.tsx',
      '!src/legacy/**',
    ]);
    expect(optimizeDeps.exclude).toStrictEqual([LIBRARY, 'linked-lib']);
    expect(optimizeDeps.include).toStrictEqual([
      '@stylexjs/stylex',
      'react/compiler-runtime',
      'zod',
    ]);
  });

  it.each([
    {
      expected: ['react/compiler-runtime', 'zod'],
      withReactCompilerInclude: true,
      withStylexInclude: false,
    },
    {
      expected: ['@stylexjs/stylex', 'zod'],
      withReactCompilerInclude: false,
      withStylexInclude: true,
    },
    {
      expected: ['zod'],
      withReactCompilerInclude: false,
      withStylexInclude: false,
    },
  ])(
    'drops the include of a compiler the app does not run: $expected',
    ({ expected, withReactCompilerInclude, withStylexInclude }) => {
      expect(
        createSourceLibraryOptimizeDepsConfig({
          appRootUrl: OWN_URL,
          include: ['zod'],
          libraries: [],
          withReactCompilerInclude,
          withStylexInclude,
        }).optimizeDeps.include,
      ).toStrictEqual(expected);
    },
  );

  it.each([undefined, ''])(
    'leaves the cache folder to Vite when cacheDir is %j',
    (cacheDir) => {
      expect(
        createSourceLibraryOptimizeDepsConfig({
          appRootUrl: OWN_URL,
          cacheDir,
          libraries: [],
        }),
      ).not.toHaveProperty('cacheDir');
    },
  );

  it('sets the cache folder when cacheDir names one', () => {
    expect(
      createSourceLibraryOptimizeDepsConfig({
        appRootUrl: OWN_URL,
        cacheDir: 'node_modules/.vite-preview',
        libraries: [],
      }),
    ).toHaveProperty('cacheDir', 'node_modules/.vite-preview');
  });
});
