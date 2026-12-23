/// <reference types="vite-plus/client" />
import { builtinModules } from 'node:module';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

type Manifest = {
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly exports: Readonly<Record<string, string>>;
  readonly peerDependencies: Readonly<Record<string, string>>;
  readonly peerDependenciesMeta?: Readonly<
    Record<string, { readonly optional?: boolean }>
  >;
};

const SOURCES = import.meta.glob<string>(
  ['./*.ts', './*.mjs', '!./*.test.ts'],
  { eager: true, import: 'default', query: '?raw' },
);

const MANIFEST_SOURCE = import.meta.glob<string>('../package.json', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const CORE_ENTRIES = [
  './eslint-restrictions',
  './fixReactRouterAssets',
  './fmt',
  './lint',
  './optimizeDeps',
  './pack',
  './run',
];

const IMPORT_SPECIFIER =
  /(?:\bfrom\s+|\bimport\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/gmu;

const WORKSPACE_RESOLVER_CALL =
  /\b(?:fromWorkspace|importFromWorkspace|resolveWorkspaceImportSpecifier)\(([^)]*)\)/gu;

const STRING_LITERAL = /['"]([^'"]+)['"]/u;

const manifest: Manifest = JSON.parse(
  MANIFEST_SOURCE['../package.json'] ?? '{}',
);

const packageNameOf = (specifier: string) => {
  const [scope = '', name = ''] = specifier.split('/', 2);
  return scope.startsWith('@') ? `${scope}/${name}` : scope;
};

const isBuiltin = (specifier: string) =>
  specifier.startsWith('node:') || builtinModules.includes(specifier);

const sourceOf = (file: string) => {
  const source = SOURCES[file];
  if (source === undefined) {
    throw new Error(`no source module ${file}`);
  }
  return source;
};

const specifiersIn = (file: string) => [
  ...sourceOf(file)
    .matchAll(IMPORT_SPECIFIER)
    .map(([, specifier = '']) => specifier),
  ...sourceOf(file)
    .matchAll(WORKSPACE_RESOLVER_CALL)
    .map(([, args = '']) => STRING_LITERAL.exec(args)?.[1])
    .filter((specifier) => specifier !== undefined),
];

type ResolveRelativeArgs = {
  readonly file: string;
  readonly specifier: string;
};

const resolveRelative = ({ file, specifier }: ResolveRelativeArgs) =>
  `./${path.posix.join(path.posix.dirname(file), specifier)}`;

const filesReachedFrom = (entry: string) => {
  const reached = new Set([entry]);
  const pending = [entry];

  while (pending.length > 0) {
    const file = pending.pop() ?? entry;
    const next = specifiersIn(file)
      .filter((specifier) => specifier.startsWith('.'))
      .map((specifier) => resolveRelative({ file, specifier }))
      .filter((target) => !reached.has(target));
    for (const target of next) {
      reached.add(target);
      pending.push(target);
    }
  }

  return [...reached];
};

const packagesReachedFrom = (subpath: string) => {
  const target = manifest.exports[subpath];
  if (target === undefined) {
    throw new Error(`package.json exports no ${subpath}`);
  }
  const entry = `./${path.posix.relative('src', target)}`;

  return [
    ...new Set(
      filesReachedFrom(entry)
        .flatMap((file) => specifiersIn(file))
        .filter(
          (specifier) => !specifier.startsWith('.') && !isBuiltin(specifier),
        )
        .map((specifier) => packageNameOf(specifier)),
    ),
  ];
};

const isOptional = (peer: string) =>
  manifest.peerDependenciesMeta?.[peer]?.optional === true;

const corePackages = [
  ...new Set(CORE_ENTRIES.flatMap((subpath) => packagesReachedFrom(subpath))),
].toSorted((left, right) => left.localeCompare(right));

describe('peer dependencies', () => {
  it('declares every package an entry imports as a peer, and no runtime dependency', () => {
    const undeclared = Object.keys(manifest.exports)
      .flatMap((subpath) => packagesReachedFrom(subpath))
      .filter((name) => !Object.hasOwn(manifest.peerDependencies, name));

    expect(undeclared).toEqual([]);
    expect(manifest.dependencies).toBeUndefined();
  });

  it('keeps a peer required only when an entry that needs no ESLint and no Vite plugin imports it', () => {
    const required = Object.keys(manifest.peerDependencies)
      .filter((peer) => !isOptional(peer))
      .toSorted((left, right) => left.localeCompare(right));

    expect(required).toEqual(corePackages);
  });

  it('reaches vite-plus from the core entries and no ESLint package', () => {
    expect(corePackages).toEqual(['vite-plus']);
  });

  it('makes every peer an ESLint factory loads optional', () => {
    const eslintPeers = [
      ...packagesReachedFrom('./eslint-base-custom-rules'),
      ...packagesReachedFrom('./eslint-custom-rules'),
    ];

    expect(eslintPeers).toContain('@lcabrera/eslint-plugin');
    expect(eslintPeers).toContain('eslint-plugin-react-x');
    expect(eslintPeers.filter((peer) => !isOptional(peer))).toEqual([]);
  });
});
