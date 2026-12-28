import type { PluginOption } from 'vite-plus';

import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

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
const NAMED = ['@acme/ui'];
const PRESETS = [
  [
    '@babel/preset-typescript',
    { allExtensions: true, allowDeclareFields: true, isTSX: true },
  ],
];
const APP_FILE = '/app/src/Row.jsx';
const OTHER_FILE = '/app/node_modules/other/Row.jsx';
const UI_FILE = '/app/node_modules/@acme/ui/src/Row.jsx';
const VERSION_QUERY = '?v=1a2b3c4d';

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

const transformed = ({ id, options }: CompiledArgs) =>
  babelPlugin(options).transform(COMPONENT, id);

const compiled = async (args: CompiledArgs) => {
  const result = await transformed(args);

  if (result === undefined) {
    throw new Error(`the Babel plugin did not transform ${args.id}`);
  }
  return result.code.includes(COMPILER_RUNTIME);
};

describe('createReactRouterPluginsConfig', () => {
  it.each([
    { id: APP_FILE, isCompiled: true, name: 'the application' },
    { id: '/app/src/Row.js', isCompiled: true, name: 'a file with no x' },
    { id: UI_FILE, isCompiled: false, name: 'a package' },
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
    { id: APP_FILE, isCompiled: true, name: 'the application' },
    { id: UI_FILE, isCompiled: true, name: 'the named package' },
    {
      id: `${UI_FILE}${VERSION_QUERY}`,
      isCompiled: true,
      name: 'the named package as the development server asks for it',
    },
    {
      id: `/app/node_modules/@acme/ui/Row.js${VERSION_QUERY}`,
      isCompiled: true,
      name: 'a file of the named package with no x',
    },
    { id: OTHER_FILE, isCompiled: false, name: 'another package' },
    {
      id: `${OTHER_FILE}${VERSION_QUERY}`,
      isCompiled: false,
      name: 'another package as the development server asks for it',
    },
  ])(
    'with compiledPackages compiles $name: $isCompiled',
    async ({ id, isCompiled }) => {
      expect(await compiled({ id, options: { compiledPackages: NAMED } })).toBe(
        isCompiled,
      );
    },
  );

  it.each([
    {
      id: `${UI_FILE}${VERSION_QUERY}`,
      name: 'a versioned file when no package is named',
      options: {},
    },
    {
      id: `${UI_FILE}?raw`,
      name: 'a file imported as text',
      options: { compiledPackages: NAMED },
    },
    {
      id: `/app/src/Row.test.jsx${VERSION_QUERY}`,
      name: 'a test file when a package is named',
      options: { compiledPackages: NAMED },
    },
    {
      id: '/app/src/Row.test.jsx',
      name: 'a test file when no package is named',
      options: {},
    },
    {
      id: `${UI_FILE}${VERSION_QUERY}`,
      name: 'a file the pattern of the caller refuses',
      options: { babelIncludePattern: /\.jsx$/, compiledPackages: NAMED },
    },
  ])('keeps Babel away from $name', async ({ id, options }) => {
    expect(await transformed({ id, options })).toBeUndefined();
  });

  it('runs the same Babel pass on a dependency that is pre-bundled', async () => {
    const { optimizeDeps } = await babelPlugin().config();

    expect(optimizeDeps).toMatchObject({
      rolldownOptions: { plugins: [{ name: 'rolldown-plugin-babel' }] },
    });
    expect(optimizeDeps).not.toHaveProperty('esbuildOptions');
  });

  it('compiles only what the plugin list of the caller accepts', async () => {
    const isOtherFile = (filename: string) => filename === OTHER_FILE;
    const options = {
      babelConfigOverrides: {
        plugins: [[COMPILER, { sources: isOtherFile }]],
        presets: PRESETS,
      },
    };

    expect(await compiled({ id: OTHER_FILE, options })).toBe(true);
    expect(await compiled({ id: APP_FILE, options })).toBe(false);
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
