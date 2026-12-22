import { describe, expect, it } from 'vite-plus/test';

import {
  importSpecifiers,
  selfContained,
  unimportableProblems,
} from './publish-smoke.mjs';

const packed = ({
  dependencies = {},
  exports_ = {},
  name,
  peerDependencies = {},
}) => ({
  manifest: { dependencies, exports: exports_, peerDependencies },
  name,
});

describe('importSpecifiers', () => {
  it('maps each concrete subpath onto what a consumer would write', () => {
    expect(
      importSpecifiers(
        packed({
          exports_: {
            './b.util': {
              default: './dist/b.util.mjs',
              types: './dist/b.util.d.mts',
            },
          },
          name: '@lcabrera/utils',
        }),
      ),
    ).toEqual(['@lcabrera/utils/b.util']);
  });

  it('attempts a target that still points at TypeScript source', () => {
    expect(
      importSpecifiers(
        packed({
          exports_: { './shared': './src/tsconfig.shared.ts' },
          name: '@lcabrera/tsconfig',
        }),
      ),
    ).toEqual(['@lcabrera/tsconfig/shared']);
  });

  it('skips the manifest, wildcards and linked assets', () => {
    expect(
      importSpecifiers(
        packed({
          exports_: {
            './components/*': './dist/components/*.mjs',
            './package.json': './package.json',
            './reset.css': './dist/reset.css',
          },
          name: '@lcabrera/ui',
        }),
      ),
    ).toEqual([]);
  });
});

describe('selfContained', () => {
  const utils = packed({ name: '@lcabrera/utils' });
  const api = packed({
    dependencies: { '@lcabrera/utils': '0.1.1' },
    name: '@lcabrera/api',
  });
  const server = packed({
    dependencies: { pg: '^8.23.0' },
    name: '@lcabrera/server',
  });

  it('keeps a package whose dependencies are packed alongside it', () => {
    expect(selfContained([utils, api]).map(({ name }) => name)).toEqual([
      '@lcabrera/utils',
      '@lcabrera/api',
    ]);
  });

  it('drops a package that would need a registry', () => {
    expect(selfContained([utils, server]).map(({ name }) => name)).toEqual([
      '@lcabrera/utils',
    ]);
  });

  it('drops a package whose packed dependency needs a registry', () => {
    const plugin = packed({
      dependencies: { '@typescript-eslint/utils': '^8.0.0' },
      name: '@lcabrera/eslint-plugin',
    });
    const config = packed({
      dependencies: { '@lcabrera/eslint-plugin': '0.1.0' },
      name: '@lcabrera/vite-config',
    });

    expect(
      selfContained([utils, plugin, config]).map(({ name }) => name),
    ).toEqual(['@lcabrera/utils']);
  });

  it('drops a package with a peer, optional or not, that is not packed', () => {
    const config = packed({
      name: '@lcabrera/vite-config',
      peerDependencies: { eslint: '^10.0.0', 'vite-plus': '1.0.0' },
    });

    expect(selfContained([utils, config]).map(({ name }) => name)).toEqual([
      '@lcabrera/utils',
    ]);
  });

  it('keeps a package whose peer is packed alongside it', () => {
    const standards = packed({ name: '@lcabrera/repo-standards' });
    const devkit = packed({
      name: '@lcabrera/devkit',
      peerDependencies: { '@lcabrera/repo-standards': '>=0.1.0 <1.0.0' },
    });

    expect(selfContained([standards, devkit]).map(({ name }) => name)).toEqual([
      '@lcabrera/repo-standards',
      '@lcabrera/devkit',
    ]);
  });

  it('tolerates a dependency cycle among packed packages', () => {
    const left = packed({ dependencies: { right: '1.0.0' }, name: 'left' });
    const right = packed({ dependencies: { left: '1.0.0' }, name: 'right' });

    expect(selfContained([left, right]).map(({ name }) => name)).toEqual([
      'left',
      'right',
    ]);
  });
});
const lane = ({ name, specifiers }) => ({ packed: { name }, specifiers });

describe('unimportableProblems', () => {
  it('reports a lane package that contributes no specifier', () => {
    expect(
      unimportableProblems([
        lane({ name: '@lcabrera/assets', specifiers: [] }),
      ]).join('\n'),
    ).toContain('@lcabrera/assets');
  });

  it('reports each empty package, not just the first', () => {
    expect(
      unimportableProblems([
        lane({ name: '@lcabrera/a', specifiers: [] }),
        lane({ name: '@lcabrera/b', specifiers: ['@lcabrera/b/x'] }),
        lane({ name: '@lcabrera/c', specifiers: [] }),
      ]),
    ).toHaveLength(2);
  });

  it('says nothing when every lane package imports something', () => {
    expect(
      unimportableProblems([
        lane({ name: '@lcabrera/a', specifiers: ['@lcabrera/a/x'] }),
      ]),
    ).toEqual([]);
  });
});
