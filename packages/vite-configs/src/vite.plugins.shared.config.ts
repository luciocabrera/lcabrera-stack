import type { BabelPluginOptions } from 'vite-plugin-babel';
import type { PluginOption } from 'vite-plus';

import { reactRouter } from '@react-router/dev/vite';
import { unplugin as stylex } from '@stylexjs/unplugin';
import { fileURLToPath, URL } from 'node:url';
import babel from 'vite-plugin-babel';

import { createReactCompilerSources } from './createReactCompilerSources.util.ts';
import { fixReactRouterAssets } from './fixReactRouterAssets.plugin.ts';

type BabelTransformer = {
  readonly transform: (...args: TransformArgs) => unknown;
};

type CompilerArgs =
  | {
      /** A `plugins` list replaces the default one, the React Compiler included. */
      readonly babelConfigOverrides?: UnknownRecord;
      readonly compiledPackages?: never;
    }
  | {
      readonly babelConfigOverrides?: UnknownRecord & {
        readonly plugins?: never;
      };
      /** Installed packages the React Compiler also compiles, by name; default: none. */
      readonly compiledPackages?: readonly string[];
    };

type CreateBabelPluginArgs = BabelPluginOptions & {
  readonly compiledPackages: readonly string[];
};

type CreateReactRouterPluginsConfigArgs = CompilerArgs & {
  readonly appRootUrl: string;
  readonly babelIncludePattern?: RegExp;
  readonly isTestTaskRun?: boolean;
  readonly pluginsAfter?: PluginOption[];
  readonly pluginsBefore?: PluginOption[];
  readonly stylexAliases?: Readonly<Record<string, string>>;
  readonly stylexAliasPattern?: string;
  readonly stylexDev?: boolean;
  readonly stylexUseCSSLayers?: boolean;
  readonly withBabelPlugin?: boolean;
  readonly withFixReactRouterAssetsPlugin?: boolean;
  readonly withReactRouterPlugin?: boolean;
};

type TransformArgs = readonly [code: string, id: string];

type UnknownRecord = Record<string, unknown>;

const VERSION_QUERY = /\?v=[^&]*$/;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null;

const migrateOptimizeDepsConfig = (configResult: unknown): unknown => {
  if (!isRecord(configResult)) {
    return configResult;
  }

  const optimizeDeps = configResult.optimizeDeps;

  if (
    !isRecord(optimizeDeps) ||
    !Object.hasOwn(optimizeDeps, 'esbuildOptions')
  ) {
    return configResult;
  }

  const { esbuildOptions, ...restOptimizeDeps } = optimizeDeps;

  const nextOptimizeDeps =
    esbuildOptions === undefined
      ? restOptimizeDeps
      : {
          ...restOptimizeDeps,
          rolldownOptions: restOptimizeDeps.rolldownOptions ?? esbuildOptions,
        };

  return {
    ...configResult,
    optimizeDeps: nextOptimizeDeps,
  };
};

const patchDeprecatedOptimizeDeps = (pluginOption: unknown): unknown => {
  if (Array.isArray(pluginOption)) {
    return pluginOption.map((option) => patchDeprecatedOptimizeDeps(option));
  }

  if (!isRecord(pluginOption)) {
    return pluginOption;
  }

  const configHook = pluginOption.config;

  if (typeof configHook !== 'function') {
    return pluginOption;
  }

  return {
    ...pluginOption,
    config: async (...args: readonly unknown[]) => {
      const result = await configHook(...args);
      return migrateOptimizeDepsConfig(result);
    },
  };
};

const stripConfigureServerHook = (pluginOption: PluginOption): PluginOption => {
  if (Array.isArray(pluginOption)) {
    return pluginOption.map((option) => stripConfigureServerHook(option));
  }

  if (!isRecord(pluginOption) || !('configureServer' in pluginOption)) {
    return pluginOption;
  }

  return Object.fromEntries(
    Object.entries(pluginOption).filter(([key]) => key !== 'configureServer'),
  ) as PluginOption;
};

const isTestTaskRunFromEnv = (): boolean =>
  process.env.REACT_ROUTER_TEST_TASK === 'true' ||
  process.env.VITEST === 'true';

const toReactCompilerPlugin = (compiledPackages: readonly string[]) =>
  compiledPackages.length === 0
    ? ['babel-plugin-react-compiler']
    : [
        'babel-plugin-react-compiler',
        { sources: createReactCompilerSources(compiledPackages) },
      ];

const createBabelPlugin = ({
  compiledPackages,
  ...options
}: CreateBabelPluginArgs) => {
  const plugin: unknown = babel(options);

  if (compiledPackages.length === 0) return plugin;

  const babelPlugin = plugin as BabelTransformer;
  const isCompiled = createReactCompilerSources(compiledPackages);

  return {
    ...babelPlugin,
    transform: (...[code, id]: TransformArgs) =>
      babelPlugin.transform(
        code,
        isCompiled(id) ? id.replace(VERSION_QUERY, '') : id,
      ),
  };
};

export const createReactRouterPluginsConfig = ({
  appRootUrl,
  babelConfigOverrides = {},
  babelIncludePattern = /^(?!.*\.test\.).*\.[jt]sx?$/,
  compiledPackages = [],
  isTestTaskRun = isTestTaskRunFromEnv(),
  pluginsAfter = [],
  pluginsBefore = [],
  stylexAliases = {},
  stylexAliasPattern = '../src/*',
  stylexDev = process.env.NODE_ENV === 'development',
  stylexUseCSSLayers = true,
  withBabelPlugin = true,
  withFixReactRouterAssetsPlugin = true,
  withReactRouterPlugin = true,
}: CreateReactRouterPluginsConfigArgs): PluginOption[] => {
  const reactRouterPlugin =
    isTestTaskRun || !withReactRouterPlugin ? [] : [reactRouter()];
  const babelPlugin =
    isTestTaskRun || !withBabelPlugin
      ? []
      : [
          patchDeprecatedOptimizeDeps(
            createBabelPlugin({
              babelConfig: {
                plugins: [toReactCompilerPlugin(compiledPackages)],
                presets: ['@babel/preset-typescript'],
                ...babelConfigOverrides,
              },
              compiledPackages,
              include: babelIncludePattern,
            }),
          ),
        ];

  const stylexPlugin = stylex.vite({
    aliases: {
      '@/*': [fileURLToPath(new URL(stylexAliasPattern, appRootUrl))],
      ...Object.fromEntries(
        Object.entries(stylexAliases).map(([alias, pattern]) => [
          alias,
          [fileURLToPath(new URL(pattern, appRootUrl))],
        ]),
      ),
    },
    dev: stylexDev,
    useCSSLayers: stylexUseCSSLayers,
  });

  return [
    ...pluginsBefore,
    isTestTaskRun ? stripConfigureServerHook(stylexPlugin) : stylexPlugin,
    ...(withFixReactRouterAssetsPlugin ? [fixReactRouterAssets()] : []),
    ...reactRouterPlugin,
    ...babelPlugin,
    ...pluginsAfter,
  ];
};
