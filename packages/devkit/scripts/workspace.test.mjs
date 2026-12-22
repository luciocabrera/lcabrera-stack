/*
 * The two halves of the monorepo rung that are written in different files and
 * have to agree: the manifest fields, which `create` writes, and the blueprint,
 * which `sync` materialises.
 *
 * Neither half can check the other at run time — the manifest is written before
 * anything is installed, and the blueprint is inert data — so a pin that moved
 * on one side would reach a consumer as a tree that installs and then refuses
 * its own engine, or a task filtering for a workspace that is not there.
 */

import { readFileSync } from 'node:fs';
import { dirname, join, matchesGlob, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vite-plus/test';

import { configs } from '../assets/workspace/packages/typescript-config/tsconfig.entries.ts';
import { initialManifest, TOOLCHAIN_RANGES } from './create.mjs';
import { readFilesUnder } from './files.mjs';
import {
  APP_WORKSPACE,
  BLUEPRINT_TASK_NAMES,
  DATABASE_TASKS,
  GENERATED_TSCONFIGS,
  NODE_VERSION,
  nodeEngineBand,
  TSCONFIG_WORKSPACE,
  withWorkspaceFields,
  WORKSPACE_DEPENDENCIES,
  WORKSPACE_SCRIPTS,
  WORKSPACE_TASKS,
  workspaceScriptsFor,
} from './workspace.mjs';

const BLUEPRINT = join(
  dirname(dirname(fileURLToPath(import.meta.url))),
  'assets',
  'workspace',
);

const read = (...segments) =>
  readFileSync(join(BLUEPRINT, ...segments), 'utf8');

const CATALOGS_KEY = 'catalogs:';

const GROUP_HEADER = /^ {2}([\w-]+):[ \t]*$/;

const GROUP_ENTRY = /^ {4}'?([^':]+)'?:[ \t]*(.+)$/;

const QUOTED = /^(['"])(.*)\1$/;

const unquote = (value) => QUOTED.exec(value)?.[2] ?? value;

const catalogGroups = (workspaceFile) => {
  const lines = workspaceFile.split('\n');
  const start = lines.indexOf(CATALOGS_KEY);
  const groups = new Map();
  if (start === -1) return groups;

  let current;
  const rest = lines.slice(start + 1);
  for (const line of rest) {
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue;
    const header = GROUP_HEADER.exec(line);
    if (header) {
      current = header[1];
      groups.set(current, []);
      continue;
    }
    const entry = GROUP_ENTRY.exec(line);
    if (entry === null || current === undefined) break;
    groups.get(current).push([entry[1], unquote(entry[2].trim())]);
  }
  return groups;
};

const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'peerDependencies',
];

const shippedManifests = () =>
  ['workspace', 'full'].flatMap((group) =>
    readFilesUnder({
      directory: join(dirname(BLUEPRINT), group),
      root: dirname(BLUEPRINT),
    }).filter(({ path }) => path.endsWith('/package.json')),
  );

const catalogedLiterals = ({ groups, manifest }) => {
  const owners = new Map(
    groups
      .entries()
      .flatMap(([group, entries]) => entries.map(([name]) => [name, group])),
  );
  return DEPENDENCY_FIELDS.flatMap((field) =>
    Object.entries(manifest[field] ?? {}),
  )
    .filter(
      ([name, specifier]) =>
        owners.has(name) && specifier !== `catalog:${owners.get(name)}`,
    )
    .map(
      ([name, specifier]) =>
        `${name}: ${specifier}, not catalog:${owners.get(name)}`,
    );
};

describe('nodeEngineBand', () => {
  test('admits the whole major the pin sits in, and nothing above it', () => {
    expect(nodeEngineBand('26.8.2')).toBe('>=26 <27');
    expect(nodeEngineBand('7.0.0')).toBe('>=7 <8');
  });

  test('is wider than the pin, so a patch release is not a hard failure', () => {
    expect(nodeEngineBand(NODE_VERSION)).not.toBe(NODE_VERSION);
  });

  test('refuses a version it cannot read a major out of', () => {
    expect(() => nodeEngineBand('latest')).toThrow(/major version/);
  });
});

describe('the pin and the band arrive together', () => {
  test('the band is derived from the version the blueprint pins', () => {
    expect(read('.node-version').trim()).toBe(NODE_VERSION);
  });

  test('the tree the rung emits declares the band it derived', () => {
    expect(withWorkspaceFields().engines.node).toBe(
      nodeEngineBand(NODE_VERSION),
    );
  });
});

describe('the tasks name what the blueprint holds', () => {
  test('every task is named once, so the block cannot silently lose one', () => {
    const names = WORKSPACE_TASKS.map(({ name }) => name);
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names).size).toBe(names.length);
    expect(Object.keys(WORKSPACE_SCRIPTS)).toEqual(names);
  });

  test('the generator task filters for the workspace that is shipped', () => {
    const manifest = JSON.parse(
      read('packages', 'typescript-config', 'package.json'),
    );
    expect(manifest.name).toBe(TSCONFIG_WORKSPACE);
    expect(WORKSPACE_SCRIPTS['tsconfig:generate']).toContain(
      TSCONFIG_WORKSPACE,
    );
  });

  test('the app tasks filter for the application that is shipped', () => {
    const manifest = JSON.parse(read('apps', 'web', 'package.json'));
    expect(manifest.name).toBe(APP_WORKSPACE);
    for (const name of ['build', 'dev', 'start']) {
      expect(WORKSPACE_SCRIPTS[name]).toBe(
        `vp run --fail-if-no-match --filter ${APP_WORKSPACE} ${name}`,
      );
    }
  });

  test('every dependency the rung adds resolves through the catalog', () => {
    const catalogued = Object.values(WORKSPACE_DEPENDENCIES).filter(
      (specifier) => !specifier.startsWith('catalog:'),
    );
    expect(catalogued).toEqual([]);
  });

  test('the catalog a dependency names holds that dependency', () => {
    const groups = catalogGroups(read('pnpm-workspace.yaml'));
    expect(groups.keys().toArray().length).toBeGreaterThan(0);
    for (const [name, specifier] of Object.entries(WORKSPACE_DEPENDENCIES)) {
      const group = groups.get(specifier.slice('catalog:'.length)) ?? [];
      expect(group.map(([entry]) => entry)).toContain(name);
    }
  });

  test('the generator task formats what it wrote, never the whole tree', () => {
    const task = WORKSPACE_SCRIPTS['tsconfig:generate'];
    expect(task).toContain(`vp fmt '${GENERATED_TSCONFIGS}'`);
    expect(task).not.toMatch(/vp fmt[ \t]+\.(?:[ \t]|$)/);
  });

  test('the glob reaches every config the roster writes, at every depth', () => {
    const written = configs.map((entry) =>
      relative(BLUEPRINT, entry.filePath).split(sep).join('/'),
    );
    expect(written.length).toBeGreaterThan(1);
    expect(new Set(written.map((path) => path.split('/').length)).size).toBe(2);
    for (const path of written) {
      expect(matchesGlob(path, GENERATED_TSCONFIGS)).toBe(true);
    }
  });

  test('and reaches nothing the roster did not write', () => {
    for (const path of [
      'packages/typescript-config/tsconfig.entries.ts',
      'vite.config.ts',
      'package.json',
    ]) {
      expect(matchesGlob(path, GENERATED_TSCONFIGS)).toBe(false);
    }
  });

  test('a shipped manifest takes a version the catalog declares from the catalog', () => {
    const groups = catalogGroups(read('pnpm-workspace.yaml'));
    const manifests = shippedManifests();
    expect(groups.keys().toArray()).toEqual(
      expect.arrayContaining(['build', 'stack', 'test', 'types']),
    );
    expect(manifests.map(({ path }) => path)).toEqual(
      expect.arrayContaining([
        'full/apps/web/package.json',
        'workspace/apps/web/package.json',
        'workspace/packages/typescript-config/package.json',
      ]),
    );
    const cataloged = new Set(
      groups.values().flatMap((entries) => entries.map(([name]) => name)),
    );
    for (const { content } of manifests) {
      const names = DEPENDENCY_FIELDS.flatMap((field) =>
        Object.keys(JSON.parse(content)[field] ?? {}),
      );
      expect(names.some((name) => cataloged.has(name))).toBe(true);
    }
    const literals = manifests.flatMap(({ content, path }) =>
      catalogedLiterals({ groups, manifest: JSON.parse(content) }).map(
        (entry) => `${path}: ${entry}`,
      ),
    );
    expect(literals).toEqual([]);
  });

  test('the catalog check refuses a literal range the catalog also declares', () => {
    const groups = catalogGroups(read('pnpm-workspace.yaml'));
    const manifest = {
      devDependencies: { typescript: '^6.0.3', 'vite-plus': 'catalog:test' },
    };
    expect(catalogedLiterals({ groups, manifest })).toEqual([
      'typescript: ^6.0.3, not catalog:build',
      'vite-plus: catalog:test, not catalog:build',
    ]);
  });
});

const DATABASE_TASK_NAMES = ['db:down', 'db:seed', 'db:status', 'db:up'];

describe('the database tasks', () => {
  test('are the four the full rung names, each once', () => {
    expect(DATABASE_TASKS.map(({ name }) => name)).toEqual(DATABASE_TASK_NAMES);
    expect(new Set(BLUEPRINT_TASK_NAMES).size).toBe(
      BLUEPRINT_TASK_NAMES.length,
    );
  });

  test('reach the full rung and no rung below it', () => {
    expect(Object.keys(workspaceScriptsFor({ profile: 'full' }))).toEqual(
      [...WORKSPACE_TASKS, ...DATABASE_TASKS].map(({ name }) => name),
    );
    expect(workspaceScriptsFor({ profile: 'monorepo' })).toEqual(
      WORKSPACE_SCRIPTS,
    );
    expect(workspaceScriptsFor({ profile: 'repo' })).toEqual({});
  });

  test('drive the compose file and the seed the full rung ships', () => {
    const scripts = workspaceScriptsFor({ profile: 'full' });
    const fullAssets = join(dirname(BLUEPRINT), 'full');
    for (const name of ['db:down', 'db:status', 'db:up']) {
      expect(scripts[name]).toContain('docker/local/docker-compose.yml');
    }
    expect(() =>
      readFileSync(join(fullAssets, 'docker/local/docker-compose.yml')),
    ).not.toThrow();
    const app = JSON.parse(
      readFileSync(join(fullAssets, 'apps/web/package.json'), 'utf8'),
    );
    expect(scripts['db:seed']).toBe(
      `vp run db:up && vp run --fail-if-no-match --filter ${app.name} seed`,
    );
    expect(app.scripts.seed).toContain('scripts/seed-db.mjs');
  });
});

describe('withWorkspaceFields', () => {
  test('adds the task block, the band and the package manager pin', () => {
    const manifest = withWorkspaceFields();
    expect(manifest.scripts).toEqual(WORKSPACE_SCRIPTS);
    expect(manifest.devDependencies).toEqual(WORKSPACE_DEPENDENCIES);
    expect(manifest.packageManager).toMatch(/^pnpm@\d/);
  });

  test('a field the caller set wins, so an existing repository is not broken', () => {
    const manifest = withWorkspaceFields({
      manifest: {
        engines: { node: '>=24' },
        packageManager: 'yarn@4.0.0',
        scripts: { 'test:all': 'my own runner' },
      },
    });
    expect(manifest.scripts['test:all']).toBe('my own runner');
    expect(manifest.engines.node).toBe('>=24');
    expect(manifest.packageManager).toBe('yarn@4.0.0');
  });
});

describe('initialManifest', () => {
  test('a rung below monorepo gets a manifest declaring only the toolchain', () => {
    for (const profile of ['agent', 'repo']) {
      const manifest = initialManifest({ name: 'demo', profile });
      expect(manifest.scripts).toBeUndefined();
      expect(manifest.devDependencies).toEqual(TOOLCHAIN_RANGES);
      expect(manifest.engines).toBeUndefined();
    }
  });

  test('the monorepo rung and above get the workspace fields', () => {
    for (const profile of ['monorepo', 'full']) {
      const manifest = initialManifest({ name: 'demo', profile });
      expect(manifest.name).toBe('demo');
      expect(manifest.private).toBe(true);
      expect(manifest.scripts).toEqual(workspaceScriptsFor({ profile }));
      expect(manifest.engines.node).toBe(nodeEngineBand(NODE_VERSION));
    }
  });

  test('only the full rung gets the database tasks', () => {
    const databaseTasks = DATABASE_TASKS.map(({ name }) => name);
    expect(
      Object.keys(initialManifest({ name: 'demo', profile: 'full' }).scripts),
    ).toEqual(expect.arrayContaining(databaseTasks));
    expect(
      Object.keys(
        initialManifest({ name: 'demo', profile: 'monorepo' }).scripts,
      ).filter((name) => databaseTasks.includes(name)),
    ).toEqual([]);
  });

  test('every filtered run in a created manifest fails when its filter matches nothing', () => {
    const filtered = ['monorepo', 'full'].flatMap((profile) =>
      Object.values(initialManifest({ name: 'demo', profile }).scripts)
        .flatMap((command) => command.split('&&'))
        .filter((run) => run.includes('--filter')),
    );
    expect(filtered.length).toBeGreaterThan(0);
    for (const run of filtered) {
      expect(run).toContain('--fail-if-no-match');
    }
  });

  test('a profile nobody passed places nothing, rather than everything', () => {
    expect(initialManifest({ name: 'demo' }).scripts).toBeUndefined();
  });
});
