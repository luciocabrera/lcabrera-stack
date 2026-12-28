import type { PluginOption } from 'vite-plus';

import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { createReactCompilerSources } from './createReactCompilerSources.util.ts';
import { createReactRouterPluginsConfig } from './vite.plugins.shared.config.ts';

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
  readonly id: string;
  readonly options?: Partial<FactoryArgs>;
};

type FactoryArgs = Parameters<typeof createReactRouterPluginsConfig>[0];

const COMPILER = 'babel-plugin-react-compiler';
const COMPILER_RUNTIME = 'react/compiler-runtime';
const COMPONENT = 'export const Row = ({ label }) => <p>{label.trim()}</p>;';
const NAMED = ['@acme/ui', 'plain-kit'];
const PRESETS = [
  [
    '@babel/preset-typescript',
    { allExtensions: true, allowDeclareFields: true, isTSX: true },
  ],
];
const PNPM_UI =
  '/app/node_modules/.pnpm/@acme+ui@1.0.0_react@19.0.0/node_modules/@acme/ui/src';
const PNPM_OTHER =
  '/app/node_modules/.pnpm/other@1.0.0_@acme+ui@1.0.0/node_modules/other';

const isBabelPlugin = (
  plugin: PluginOption,
): plugin is BabelPlugin & PluginOption =>
  typeof plugin === 'object' &&
  plugin !== null &&
  'name' in plugin &&
  plugin.name === 'babel-plugin' &&
  'transform' in plugin;

const babelPlugin = (options: Partial<FactoryArgs> = {}) => {
  const args = {
    appRootUrl: import.meta.url,
    babelConfigOverrides: { presets: PRESETS },
    babelIncludePattern: /\.[jt]sx?(?:$|\?)/,
    isTestTaskRun: false,
    withFixReactRouterAssetsPlugin: false,
    withReactRouterPlugin: false,
    ...options,
  } as FactoryArgs;
  const plugin = createReactRouterPluginsConfig(args).find((candidate) =>
    isBabelPlugin(candidate),
  );

  if (plugin === undefined) throw new Error('the factory set up no Babel');
  return plugin;
};

const compiled = async ({ id, options }: CompiledArgs) => {
  const result = await babelPlugin(options).transform(COMPONENT, id);

  if (result === undefined) {
    throw new Error(`the Babel plugin did not transform ${id}`);
  }
  return result.code.includes(COMPILER_RUNTIME);
};

describe('createReactRouterPluginsConfig', () => {
  it.each([
    { id: '/app/src/Row.jsx', isCompiled: true, name: 'the application' },
    { id: `${PNPM_UI}/Row.jsx`, isCompiled: false, name: 'a package' },
    {
      id: '/app/my_node_modules/Row.jsx',
      isCompiled: false,
      name: 'a path only the check of the compiler itself refuses',
    },
  ])('by default compiles $name: $isCompiled', async ({ id, isCompiled }) => {
    expect(await compiled({ id })).toBe(isCompiled);
    expect(await compiled({ id, options: { compiledPackages: [] } })).toBe(
      isCompiled,
    );
  });

  it.each([
    { id: '/app/src/Row.jsx', name: 'an application file' },
    {
      id: '/app/src/Row.jsx?from=/node_modules/other/index.js',
      name: 'an application file whose query names a package',
    },
    {
      id: '/repo/packages/kit/src/Row.jsx',
      name: 'a linked workspace package',
    },
    { id: `${PNPM_UI}/Row.jsx`, name: 'a named package in the pnpm store' },
    {
      id: `${PNPM_UI}/Row.jsx?v=1a2b3c4d`,
      name: 'a named package file with a query',
    },
    {
      id: '/app/node_modules/@acme/ui/src/Row.jsx',
      name: 'a hoisted named package',
    },
    {
      id: '/app/node_modules/plain-kit/Row.jsx',
      name: 'a named package with no scope',
    },
    {
      id: '/app/node_modules/other/node_modules/@acme/ui/src/Row.jsx',
      name: 'a named package nested in another',
    },
  ])('compiles $name when compiledPackages names it', async ({ id }) => {
    expect(await compiled({ id, options: { compiledPackages: NAMED } })).toBe(
      true,
    );
  });

  it.each([
    { id: `${PNPM_OTHER}/Row.jsx`, name: 'a package with a named peer' },
    { id: '/app/node_modules/other/Row.jsx', name: 'a hoisted package' },
    {
      id: '/app/node_modules/other.jsx',
      name: 'a file straight in the folder',
    },
    { id: '/app/node_modules/@acme/api/Row.jsx', name: 'the same scope' },
    { id: '/app/node_modules/@acme/ui-extra/Row.jsx', name: 'a longer name' },
    {
      id: '/app/node_modules/@acme/ui/node_modules/other/Row.jsx',
      name: 'a dependency nested in a named package',
    },
    {
      id: '/app/node_modules/other/Row.jsx?from=/node_modules/@acme/ui/Row.jsx',
      name: 'a package whose query names one',
    },
  ])('leaves $name alone', async ({ id }) => {
    expect(await compiled({ id, options: { compiledPackages: NAMED } })).toBe(
      false,
    );
  });

  it('runs the same Babel pass on a dependency that is pre-bundled', async () => {
    const { optimizeDeps } = await babelPlugin().config();

    expect(optimizeDeps).toMatchObject({
      rolldownOptions: { plugins: [{ name: 'rolldown-plugin-babel' }] },
    });
    expect(optimizeDeps).not.toHaveProperty('esbuildOptions');
  });

  it('uses a plugin list of the caller as it is', async () => {
    const args = {
      appRootUrl: import.meta.url,
      babelConfigOverrides: { plugins: [COMPILER], presets: PRESETS },
    };
    expect(await compiled({ id: `${PNPM_UI}/Row.jsx`, options: args })).toBe(
      false,
    );
  });
});

describe('CreateReactRouterPluginsConfigArgs', () => {
  it('refuses compiledPackages beside a plugin list', () => {
    expectTypeOf<{
      readonly appRootUrl: string;
      readonly babelConfigOverrides: { readonly plugins: string[] };
      readonly compiledPackages: string[];
    }>().not.toExtend<FactoryArgs>();
    expectTypeOf<{
      readonly appRootUrl: string;
      readonly babelConfigOverrides: { readonly presets: string[] };
      readonly compiledPackages: string[];
    }>().toExtend<FactoryArgs>();
  });
});

describe('createReactCompilerSources', () => {
  it.each([
    { filename: String.raw`C:\app\src\Row.jsx`, isAccepted: true },
    {
      filename: String.raw`C:\app\node_modules\@acme\ui\src\Row.jsx`,
      isAccepted: true,
    },
    {
      filename: String.raw`C:\app\node_modules\other\Row.jsx`,
      isAccepted: false,
    },
  ])(
    'reads the Windows path $filename: $isAccepted',
    ({ filename, isAccepted }) => {
      expect(createReactCompilerSources(NAMED)(filename)).toBe(isAccepted);
    },
  );
});
