/**
 * Compiles one StyleX module with the StyleX plugin and returns the code, with the rules it injects.
 */

import stylexUnplugin from '@stylexjs/unplugin';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { StylexModuleSource } from './tests.types';

type StylexPluginMeta = Parameters<typeof stylexUnplugin.raw>[1];

type StylexTransform = {
  readonly transform: (
    this: unknown,
    code: string,
    id: string,
  ) => Promise<TransformOutput> | TransformOutput;
};

type TransformOutput = string | undefined | { readonly code: string };

const SOURCE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const VITE_META: StylexPluginMeta = { framework: 'vite' };

export const compileStylexCode = async ({
  path,
  source,
}: StylexModuleSource) => {
  const created = stylexUnplugin.raw(
    {
      aliases: { '#ui/*': [`${SOURCE_ROOT}/*`] },
      dev: false,
      runtimeInjection: true,
      useCSSLayers: false,
    },
    VITE_META,
  ) as readonly StylexTransform[] | StylexTransform;
  const plugin = Array.isArray(created) ? created[0] : created;
  const output: TransformOutput = await plugin?.transform.call(
    {},
    source,
    resolve(SOURCE_ROOT, path),
  );

  return typeof output === 'string' ? output : (output?.code ?? '');
};
