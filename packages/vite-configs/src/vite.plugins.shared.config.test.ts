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
  readonly code?: string;
  readonly id: string;
  readonly options?: Partial<FactoryArgs>;
};

type FactoryArgs = Parameters<typeof createReactRouterPluginsConfig>[0];

const COMPILER = 'babel-plugin-react-compiler';
const COMPILER_RUNTIME = 'react/compiler-runtime';
const COMPONENT = `
  export const Row = ({ label }: { readonly label: string }) => (
    <p>{label.trim()}</p>
  );
`;
const HOOK = `
  import { useState } from 'react';
  const toText = <T>(value: T) => <string>(<unknown>value);
  export const useLabel = (value: unknown) => {
    const [label] = useState(value);
    return { label: toText(label).trim() };
  };
`;
const NAMED = ['@acme/ui'];
const APP_FILE = '/app/src/Row.tsx';
const OTHER_FILE = '/app/node_modules/other/Row.tsx';
const UI_FILE = '/app/node_modules/@acme/ui/src/Row.tsx';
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

const transformed = ({ code = COMPONENT, id, options }: CompiledArgs) =>
  babelPlugin(options).transform(code, id);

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
    { id: UI_FILE, isCompiled: false, name: 'a package' },
    {
      id: '/app/my_node_modules/Row.tsx',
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
    { id: OTHER_FILE, isCompiled: false, name: 'another package' },
  ])(
    'with compiledPackages compiles $name: $isCompiled',
    async ({ id, isCompiled }) => {
      expect(await compiled({ id, options: { compiledPackages: NAMED } })).toBe(
        isCompiled,
      );
    },
  );

  it.each([
    { id: '/app/src/useLabel.ts', name: 'the application' },
    {
      id: '/app/node_modules/@acme/ui/src/useLabel.ts',
      name: 'the named package',
    },
    {
      id: `/app/node_modules/@acme/ui/src/useLabel.ts${VERSION_QUERY}`,
      name: 'the named package as the development server asks for it',
    },
  ])('reads a .ts file of $name as TypeScript without JSX', async ({ id }) => {
    expect(
      await compiled({
        code: HOOK,
        id,
        options: { compiledPackages: NAMED },
      }),
    ).toBe(true);
  });

  it.each([
    {
      id: `${UI_FILE}${VERSION_QUERY}`,
      name: 'a versioned file when no package is named',
      options: {},
    },
    {
      id: `${APP_FILE}${VERSION_QUERY}`,
      name: 'a versioned application file when no package is named',
      options: {},
    },
    {
      id: `${OTHER_FILE}${VERSION_QUERY}`,
      name: 'a versioned file of another package',
      options: { compiledPackages: NAMED },
    },
    {
      id: `${UI_FILE}${VERSION_QUERY}&raw`,
      name: 'a versioned file imported as text',
      options: { compiledPackages: NAMED },
    },
    {
      id: `${UI_FILE}?raw`,
      name: 'a file imported as text',
      options: { compiledPackages: NAMED },
    },
    {
      id: `/app/src/Row.test.tsx${VERSION_QUERY}`,
      name: 'a test file when a package is named',
      options: { compiledPackages: NAMED },
    },
    {
      id: '/app/src/Row.test.tsx',
      name: 'a test file when no package is named',
      options: {},
    },
    {
      id: `${UI_FILE}${VERSION_QUERY}`,
      name: 'a file the pattern of the caller refuses',
      options: { babelIncludePattern: /\/app\/src\//, compiledPackages: NAMED },
    },
  ])('keeps Babel away from $name', async ({ id, options }) => {
    expect(await transformed({ id, options })).toBeUndefined();
  });

  it('leaves a query with more than a version in the file name', async () => {
    const query = `${VERSION_QUERY}&raw`;

    await expect(
      transformed({
        id: `${UI_FILE}${query}`,
        options: { babelIncludePattern: /Row/, compiledPackages: NAMED },
      }),
    ).rejects.toThrow(query);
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
