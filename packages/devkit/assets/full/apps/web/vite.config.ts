/**
 * The application's own Vite configuration at the `full` rung: the one the
 * rung below places, plus the database settings. Lint and format are absent on
 * purpose. From the workspace root, Vite+ reads those from the root config
 * and does not apply a nested one. From a package directory it still uses
 * the root unless that package defines its own `lint` or `fmt` block, which
 * Vite+ does not recommend. The check command always uses the root.
 *
 * The component library ships TypeScript source rather than a build, so this
 * project's own toolchain compiles it. Four settings follow from that and none
 * of them is optional — StyleX has to see the library's files to emit their
 * styles, the client bundler must not pre-bundle them past that plugin, the
 * dependency scan has to read this app's pages and the library's components,
 * which import every library module a page loads in the browser, so their
 * dependencies are pre-bundled before the first page loads, and the SSR build
 * must not externalise a dependency Node cannot load as it is.
 *
 * The route reads Postgres through settings in the compose environment file,
 * which nothing else puts into the server's environment: the development
 * server and every test run load it while this file is read, without
 * overriding a variable the shell already set, and `start` sources it before
 * the application's own.
 */

import { createSourceLibraryOptimizeDepsConfig } from '@lcabrera/vite-config/optimizeDeps';
import { createReactRouterPluginsConfig } from '@lcabrera/vite-config/plugins';
import { createReactRouterRunConfig } from '@lcabrera/vite-config/run';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite-plus';

const UI_PACKAGE = '@lcabrera/ui';

const DATABASE_ENV_FILE = '../../docker/local/.env';

const uiSourceUrl = new URL('.', import.meta.resolve(UI_PACKAGE)).href;

const databaseEnvPath = fileURLToPath(
  new URL(DATABASE_ENV_FILE, import.meta.url),
);

const isMissingFile = (error: unknown) =>
  error instanceof Error && 'code' in error && error.code === 'ENOENT';

try {
  process.loadEnvFile(databaseEnvPath);
} catch (error) {
  if (!isMissingFile(error)) throw error;
}

export default defineConfig({
  ...createSourceLibraryOptimizeDepsConfig({
    appRootUrl: import.meta.url,
    libraries: [{ entries: ['components/**/*.tsx'], name: UI_PACKAGE }],
  }),
  build: {
    sourcemap: false,
  },
  plugins: createReactRouterPluginsConfig({
    appRootUrl: import.meta.url,
    babelConfigOverrides: {
      presets: [
        [
          '@babel/preset-typescript',
          { allExtensions: true, allowDeclareFields: true, isTSX: true },
        ],
      ],
    },
    babelIncludePattern: /\/src\/[^?]*\.[jt]sx?(?:$|\?)/,
    stylexAliases: { [`${UI_PACKAGE}/*`]: `${uiSourceUrl}*` },
    stylexAliasPattern: './src/*',
  }),
  resolve: {
    alias: [
      {
        find: /^@\//,
        replacement: `${fileURLToPath(new URL('src', import.meta.url))}/`,
      },
    ],
  },
  run: createReactRouterRunConfig({
    envFiles: [DATABASE_ENV_FILE, './.env'],
  }),
  ssr: {
    noExternal: [UI_PACKAGE],
  },
});
