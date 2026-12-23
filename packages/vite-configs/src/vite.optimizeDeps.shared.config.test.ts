import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';

import { toGlobPath } from './toGlobPath.util.ts';
import { createSourceLibraryOptimizeDepsConfig } from './vite.optimizeDeps.shared.config.ts';

const SCRATCH = join(
  import.meta.dirname,
  '..',
  'node_modules',
  '.cache',
  'optimize-deps-fixture',
);
const FIRST_APP = join(SCRATCH, 'first-app');
const FIRST_LIBRARY = join(FIRST_APP, 'node_modules', 'source-lib');
const OTHER_LIBRARY = join(FIRST_APP, 'node_modules', 'other-lib');
const SECOND_APP = join(SCRATCH, 'second-app (copy)');
const SECOND_LIBRARY = join(SECOND_APP, 'node_modules', 'source-lib');

const FIRST_APP_URL = pathToFileURL(join(FIRST_APP, 'vite.config.ts')).href;
const SECOND_APP_URL = pathToFileURL(join(SECOND_APP, 'vite.config.ts')).href;

const FIRST_APP_GLOB = toGlobPath(FIRST_APP);
const FIRST_LIBRARY_SOURCE = `${toGlobPath(FIRST_LIBRARY)}/src`;

type ToManifestArgs = {
  readonly exportsField: unknown;
  readonly name: string;
};

const toManifest = ({ exportsField, name }: ToManifestArgs) =>
  JSON.stringify({ exports: exportsField, name, type: 'module' });

beforeAll(() => {
  rmSync(SCRATCH, { force: true, recursive: true });
  mkdirSync(join(FIRST_LIBRARY, 'src'), { recursive: true });
  writeFileSync(
    join(FIRST_LIBRARY, 'package.json'),
    toManifest({ exportsField: { '.': './src/index.ts' }, name: 'source-lib' }),
  );
  writeFileSync(join(FIRST_LIBRARY, 'src', 'index.ts'), 'export {};\n');
  mkdirSync(join(OTHER_LIBRARY, 'source'), { recursive: true });
  writeFileSync(
    join(OTHER_LIBRARY, 'package.json'),
    toManifest({ exportsField: './source/entry.tsx', name: 'other-lib' }),
  );
  writeFileSync(join(OTHER_LIBRARY, 'source', 'entry.tsx'), 'export {};\n');
  mkdirSync(join(SECOND_LIBRARY, 'lib'), { recursive: true });
  writeFileSync(
    join(SECOND_LIBRARY, 'package.json'),
    toManifest({
      exportsField: { '.': { default: './lib/main.ts' } },
      name: 'source-lib',
    }),
  );
  writeFileSync(join(SECOND_LIBRARY, 'lib', 'main.ts'), 'export {};\n');
});

afterAll(() => {
  rmSync(SCRATCH, { force: true, recursive: true });
});

describe('createSourceLibraryOptimizeDepsConfig', () => {
  it('scans the app pages and the library main entry, and pre-bundles what the compilers inject', () => {
    expect(
      createSourceLibraryOptimizeDepsConfig({
        appRootUrl: FIRST_APP_URL,
        libraries: [{ name: 'source-lib' }],
      }),
    ).toStrictEqual({
      optimizeDeps: {
        entries: [
          `${FIRST_APP_GLOB}/src/**/*.tsx`,
          `!${FIRST_APP_GLOB}/src/root.tsx`,
          `!${FIRST_APP_GLOB}/src/**/*.server.*`,
          `!${FIRST_APP_GLOB}/src/**/*.{test,spec,stories}.*`,
          `${FIRST_LIBRARY_SOURCE}/index.ts`,
          `!${FIRST_LIBRARY_SOURCE}/**/*.server.*`,
          `!${FIRST_LIBRARY_SOURCE}/**/*.{test,spec,stories}.*`,
        ],
        exclude: ['source-lib'],
        include: ['@stylexjs/stylex', 'react/compiler-runtime'],
      },
    });
  });

  it('resolves each library from the app that names it, so two apps get their own copies', () => {
    const [first, second] = [FIRST_APP_URL, SECOND_APP_URL].map(
      (appRootUrl) =>
        createSourceLibraryOptimizeDepsConfig({
          appRootUrl,
          libraries: [{ name: 'source-lib' }],
        }).optimizeDeps.entries,
    );

    expect(first).toContain(`${FIRST_LIBRARY_SOURCE}/index.ts`);
    expect(second).toContain(`${toGlobPath(SECOND_LIBRARY)}/lib/main.ts`);
  });

  it('escapes glob syntax in a resolved path, so the scan reads it literally', () => {
    const { entries } = createSourceLibraryOptimizeDepsConfig({
      appRootUrl: SECOND_APP_URL,
      libraries: [{ name: 'source-lib' }],
    }).optimizeDeps;

    expect(entries).toContain(
      String.raw`${toGlobPath(SCRATCH)}/second-app \(copy\)/node_modules/source-lib/lib/main.ts`,
    );
  });

  it('reads library entries as globs under the folder of its main entry, still without server-only, test or story files', () => {
    const { entries } = createSourceLibraryOptimizeDepsConfig({
      appRootUrl: FIRST_APP_URL,
      libraries: [
        { entries: ['components/**/*.tsx', 'hooks/*.ts'], name: 'source-lib' },
        { name: 'other-lib' },
      ],
    }).optimizeDeps;

    expect(entries.slice(4)).toStrictEqual([
      `${FIRST_LIBRARY_SOURCE}/components/**/*.tsx`,
      `${FIRST_LIBRARY_SOURCE}/hooks/*.ts`,
      `!${FIRST_LIBRARY_SOURCE}/**/*.server.*`,
      `!${FIRST_LIBRARY_SOURCE}/**/*.{test,spec,stories}.*`,
      `${toGlobPath(OTHER_LIBRARY)}/source/entry.tsx`,
      `!${toGlobPath(OTHER_LIBRARY)}/source/**/*.server.*`,
      `!${toGlobPath(OTHER_LIBRARY)}/source/**/*.{test,spec,stories}.*`,
    ]);
  });

  it('takes the app directory and root route the router is configured with', () => {
    const { entries } = createSourceLibraryOptimizeDepsConfig({
      appDirectory: 'app',
      appRootUrl: FIRST_APP_URL,
      libraries: [],
      rootRouteFile: 'root.jsx',
    }).optimizeDeps;

    expect(entries).toStrictEqual([
      `${FIRST_APP_GLOB}/app/**/*.tsx`,
      `!${FIRST_APP_GLOB}/app/root.jsx`,
      `!${FIRST_APP_GLOB}/app/**/*.server.*`,
      `!${FIRST_APP_GLOB}/app/**/*.{test,spec,stories}.*`,
    ]);
  });

  it('appends the app own entries, exclusions and includes after the defaults', () => {
    const { optimizeDeps } = createSourceLibraryOptimizeDepsConfig({
      appRootUrl: FIRST_APP_URL,
      entries: ['scripts/preview.tsx', '!src/legacy/**'],
      exclude: ['linked-lib'],
      include: ['zod'],
      libraries: [{ name: 'source-lib' }],
    });

    expect(optimizeDeps.entries.slice(-2)).toStrictEqual([
      'scripts/preview.tsx',
      '!src/legacy/**',
    ]);
    expect(optimizeDeps.exclude).toStrictEqual(['source-lib', 'linked-lib']);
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
          appRootUrl: FIRST_APP_URL,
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
          appRootUrl: FIRST_APP_URL,
          cacheDir,
          libraries: [],
        }),
      ).not.toHaveProperty('cacheDir');
    },
  );

  it('sets the cache folder when cacheDir names one', () => {
    expect(
      createSourceLibraryOptimizeDepsConfig({
        appRootUrl: FIRST_APP_URL,
        cacheDir: 'node_modules/.vite-preview',
        libraries: [],
      }),
    ).toHaveProperty('cacheDir', 'node_modules/.vite-preview');
  });

  it('fails when the app cannot resolve a library, naming it', () => {
    expect(() =>
      createSourceLibraryOptimizeDepsConfig({
        appRootUrl: FIRST_APP_URL,
        libraries: [{ name: 'absent-lib' }],
      }),
    ).toThrow("Cannot find module 'absent-lib'");
  });
});
