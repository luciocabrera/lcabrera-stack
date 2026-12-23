/**
 * Dependency pre-bundling for an app that compiles a library from its source.
 * Such a library has to be excluded from pre-bundling so the app's compilers
 * see its files, and the dependency scan then stops at it, so nothing it
 * imports is pre-bundled. The scan is handed the library's own files instead,
 * found from the app's location because that is the copy the app runs.
 */
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

import { toGlobPath } from './toGlobPath.util.ts';

export type SourceLibrary = {
  /** Scan roots as globs relative to the folder of the library's main entry; default: the main entry alone. */
  readonly entries?: readonly string[];
  /** The package name, resolved from the app's location. */
  readonly name: string;
};

type CreateSourceLibraryOptimizeDepsConfigArgs = {
  readonly appDirectory?: string;
  readonly appRootUrl: string;
  readonly cacheDir?: string;
  readonly entries?: readonly string[];
  readonly exclude?: readonly string[];
  readonly include?: readonly string[];
  readonly libraries: readonly SourceLibrary[];
  readonly rootRouteFile?: string;
  readonly withReactCompilerInclude?: boolean;
  readonly withStylexInclude?: boolean;
};

const NON_ENTRY_FILES = '**/*.{test,spec,stories}.*';

const SERVER_ONLY_FILES = '**/*.server.*';

export const createSourceLibraryOptimizeDepsConfig = ({
  appDirectory = 'src',
  appRootUrl,
  cacheDir,
  entries = [],
  exclude = [],
  include = [],
  libraries,
  rootRouteFile = 'root.tsx',
  withReactCompilerInclude = true,
  withStylexInclude = true,
}: CreateSourceLibraryOptimizeDepsConfigArgs) => {
  const appRequire = createRequire(appRootUrl);
  const appSource = toGlobPath(
    fileURLToPath(new URL(`${appDirectory}/`, appRootUrl)),
  );

  const libraryEntries = libraries.flatMap((library) => {
    const mainEntry = appRequire.resolve(library.name);
    const sourceFolder = toGlobPath(dirname(mainEntry));
    const roots =
      library.entries === undefined
        ? [toGlobPath(mainEntry)]
        : library.entries.map((entry) => `${sourceFolder}/${entry}`);

    return [
      ...roots,
      `!${sourceFolder}/${SERVER_ONLY_FILES}`,
      `!${sourceFolder}/${NON_ENTRY_FILES}`,
    ];
  });

  return {
    ...(cacheDir !== undefined && cacheDir !== '' && { cacheDir }),
    optimizeDeps: {
      entries: [
        `${appSource}**/*.tsx`,
        `!${appSource}${toGlobPath(rootRouteFile)}`,
        `!${appSource}${SERVER_ONLY_FILES}`,
        `!${appSource}${NON_ENTRY_FILES}`,
        ...libraryEntries,
        ...entries,
      ],
      exclude: [...libraries.map(({ name }) => name), ...exclude],
      include: [
        ...(withStylexInclude ? ['@stylexjs/stylex'] : []),
        ...(withReactCompilerInclude ? ['react/compiler-runtime'] : []),
        ...include,
      ],
    },
  };
};
