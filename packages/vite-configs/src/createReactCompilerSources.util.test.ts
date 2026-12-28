import { describe, expect, it } from 'vite-plus/test';

import { createReactCompilerSources } from './createReactCompilerSources.util.ts';

const PNPM_STORE = '/app/node_modules/.pnpm';

const isAccepted = createReactCompilerSources(['@acme/ui', 'plain-kit']);

describe('createReactCompilerSources', () => {
  it.each([
    { filename: '/app/src/Row.tsx', name: 'an own file' },
    {
      filename: '/app/src/Row.tsx?from=/node_modules/other/index.js',
      name: 'an own file whose query names a package',
    },
    {
      filename: '/repo/packages/kit/src/Row.tsx',
      name: 'a linked workspace package',
    },
    {
      filename: '/app/node_modules/@acme/ui/src/Row.tsx',
      name: 'a hoisted package with a scope',
    },
    {
      filename: '/app/node_modules/plain-kit/Row.js',
      name: 'a hoisted package with no scope',
    },
    {
      filename: `${PNPM_STORE}/@acme+ui@1.0.0_react@19.0.0/node_modules/@acme/ui/src/Row.tsx`,
      name: 'a package in the pnpm store',
    },
    {
      filename: '/app/node_modules/other/node_modules/@acme/ui/src/Row.tsx',
      name: 'a package nested in another',
    },
    {
      filename: '/app/node_modules/@acme/ui/src/Row.tsx?v=1a2b3c4d',
      name: 'a package file with a query',
    },
    {
      filename: String.raw`C:\app\src\Row.tsx`,
      name: 'an own file on Windows',
    },
    {
      filename: String.raw`C:\app\node_modules\@acme\ui\src\Row.tsx`,
      name: 'a package on Windows',
    },
  ])('accepts $name', ({ filename }) => {
    expect(isAccepted(filename)).toBe(true);
  });

  it.each([
    {
      filename: '/app/node_modules/other/Row.js',
      name: 'a hoisted package',
    },
    {
      filename: '/app/node_modules/other.js',
      name: 'a file straight in the folder',
    },
    {
      filename: '/app/node_modules/@acme/api/Row.js',
      name: 'another package of the same scope',
    },
    {
      filename: '/app/node_modules/@acme/ui-extra/Row.js',
      name: 'a package whose name starts with a named one',
    },
    {
      filename: `${PNPM_STORE}/other@1.0.0_@acme+ui@1.0.0/node_modules/other/Row.js`,
      name: 'a package in the pnpm store with a named peer',
    },
    {
      filename: '/app/node_modules/@acme/ui/node_modules/other/Row.js',
      name: 'a dependency nested in a named package',
    },
    {
      filename:
        '/app/node_modules/other/Row.js?from=/node_modules/@acme/ui/Row.js',
      name: 'a package whose query names one',
    },
    {
      filename: String.raw`C:\app\node_modules\other\Row.js`,
      name: 'a package on Windows',
    },
  ])('refuses $name', ({ filename }) => {
    expect(isAccepted(filename)).toBe(false);
  });

  it('refuses every installed package when none is named', () => {
    const isAcceptedByNone = createReactCompilerSources([]);

    expect(isAcceptedByNone('/app/node_modules/@acme/ui/Row.js')).toBe(false);
    expect(isAcceptedByNone('/app/src/Row.tsx')).toBe(true);
  });
});
