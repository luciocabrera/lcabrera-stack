import type { PluginOption } from 'vite-plus';

import { describe, expect, it } from 'vite-plus/test';

import {
  createReactRouterPluginsConfig,
  isReactCompilerSource,
} from './vite.plugins.shared.config.ts';

type BabelPlugin = {
  readonly config: () => Promise<{
    readonly optimizeDeps: Readonly<Record<string, unknown>>;
  }>;
  readonly transform: BabelTransform;
};

type BabelTransform = (
  code: string,
  id: string,
) => Promise<undefined | { readonly code: string }>;

type CompiledArgs = {
  readonly babelConfigOverrides?: Record<string, unknown>;
  readonly id: string;
};

const COMPILER = 'babel-plugin-react-compiler';
const COMPILER_RUNTIME = 'react/compiler-runtime';
const COMPONENT = 'export const Row = ({ label }) => <p>{label.trim()}</p>;';
const PRESETS = [
  [
    '@babel/preset-typescript',
    { allExtensions: true, allowDeclareFields: true, isTSX: true },
  ],
];
const PNPM_UI =
  '/app/node_modules/.pnpm/@lcabrera+ui@1.0.0_react@19.0.0/node_modules/@lcabrera/ui/src';
const PNPM_OTHER =
  '/app/node_modules/.pnpm/other@1.0.0_@lcabrera+ui@1.0.0/node_modules/other';

const isBabelPlugin = (
  plugin: PluginOption,
): plugin is BabelPlugin & PluginOption =>
  typeof plugin === 'object' &&
  plugin !== null &&
  'name' in plugin &&
  plugin.name === 'babel-plugin' &&
  'transform' in plugin;

const babelPlugin = (babelConfigOverrides?: Record<string, unknown>) => {
  const plugin = createReactRouterPluginsConfig({
    appRootUrl: import.meta.url,
    babelConfigOverrides: { presets: PRESETS, ...babelConfigOverrides },
    babelIncludePattern: /\.[jt]sx?(?:$|\?)/,
    isTestTaskRun: false,
    withFixReactRouterAssetsPlugin: false,
    withReactRouterPlugin: false,
  }).find((candidate) => isBabelPlugin(candidate));

  if (plugin === undefined) throw new Error('the factory set up no Babel');
  return plugin;
};

const compiled = async ({ babelConfigOverrides, id }: CompiledArgs) => {
  const result = await babelPlugin(babelConfigOverrides).transform(
    COMPONENT,
    id,
  );

  if (result === undefined) {
    throw new Error(`the Babel plugin did not transform ${id}`);
  }
  return result.code.includes(COMPILER_RUNTIME);
};

describe('isReactCompilerSource', () => {
  it.each([
    { filename: '/app/src/Row.jsx', name: 'an application file' },
    {
      filename: String.raw`C:\app\src\Row.jsx`,
      name: 'an application file on Windows',
    },
    {
      filename: '/repo/packages/ui/src/Row.jsx',
      name: 'a linked workspace package',
    },
    {
      filename: '/app/node_modules/@lcabrera/ui/src/Row.jsx',
      name: 'a hoisted ui',
    },
    { filename: `${PNPM_UI}/Row.jsx`, name: 'a ui in the pnpm store' },
    {
      filename: String.raw`C:\app\node_modules\@lcabrera\ui\src\Row.jsx`,
      name: 'a ui on Windows',
    },
    {
      filename: `${PNPM_UI}/Row.jsx?v=1a2b3c4d`,
      name: 'a ui file with a Vite query',
    },
    {
      filename: '/app/src/Row.jsx?from=/node_modules/other/index.js',
      name: 'an application file whose query names a package',
    },
  ])('accepts $name', ({ filename }) => {
    expect(isReactCompilerSource(filename)).toBe(true);
  });

  it.each([
    { filename: '/app/node_modules/other/Row.jsx', name: 'another package' },
    {
      filename: `${PNPM_OTHER}/Row.jsx`,
      name: 'another package in the pnpm store',
    },
    {
      filename: String.raw`C:\app\node_modules\other\Row.jsx`,
      name: 'another package on Windows',
    },
    {
      filename: '/app/node_modules/@lcabrera/api/Row.jsx',
      name: 'another package of the scope',
    },
    {
      filename: '/app/node_modules/@lcabrera/ui-extra/Row.jsx',
      name: 'a package whose name starts the same',
    },
    {
      filename: '/app/node_modules/@lcabrera/ui/node_modules/other/Row.jsx',
      name: 'a package nested in ui',
    },
    {
      filename:
        '/app/node_modules/other/Row.jsx?from=/node_modules/@lcabrera/ui/',
      name: 'a package whose query names ui',
    },
  ])('refuses $name', ({ filename }) => {
    expect(isReactCompilerSource(filename)).toBe(false);
  });
});

describe('createReactRouterPluginsConfig', () => {
  it.each([
    { id: '/app/src/Row.jsx', isCompiled: true, name: 'the application' },
    { id: `${PNPM_UI}/Row.jsx`, isCompiled: true, name: 'an installed ui' },
    {
      id: `${PNPM_UI}/Row.jsx?v=1a2b3c4d`,
      isCompiled: true,
      name: 'an installed ui under a query',
    },
    {
      id: `${PNPM_OTHER}/Row.jsx`,
      isCompiled: false,
      name: 'another installed package',
    },
  ])('compiles $name: $isCompiled', async ({ id, isCompiled }) => {
    expect(await compiled({ id })).toBe(isCompiled);
  });

  it('runs the same Babel pass on a dependency that is pre-bundled', async () => {
    const { optimizeDeps } = await babelPlugin().config();

    expect(optimizeDeps).toMatchObject({
      rolldownOptions: { plugins: [{ name: 'rolldown-plugin-babel' }] },
    });
    expect(optimizeDeps).not.toHaveProperty('esbuildOptions');
  });

  it('uses a plugin list of the caller as it is', async () => {
    const id = `${PNPM_UI}/Row.jsx`;

    expect(
      await compiled({ babelConfigOverrides: { plugins: [COMPILER] }, id }),
    ).toBe(false);
    expect(
      await compiled({
        babelConfigOverrides: {
          plugins: [[COMPILER, { sources: isReactCompilerSource }]],
        },
        id,
      }),
    ).toBe(true);
  });
});
