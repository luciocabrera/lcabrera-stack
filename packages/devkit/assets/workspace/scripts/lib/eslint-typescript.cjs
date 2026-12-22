/**
 * Decides which installed packages get TypeScript 6 in place of the `build`
 * catalog's TypeScript, and builds the `.pnpmfile.cjs` hook from a workspace
 * root. CommonJS with no dependency, because pnpm loads the hook with
 * `require` before anything is installed. Pure but for `readPackageAt`, which
 * reads `pnpm-workspace.yaml` and the workspace manifests once, at load.
 *
 * Usage: required by `.pnpmfile.cjs`. It runs no command; it throws on a range
 * it cannot read or a TypeScript 6 pin a range excludes.
 */

const { readdirSync, readFileSync } = require('node:fs');
const path = require('node:path');

const { doesSatisfy } = require('./semver-range.cjs');

const CATALOG_ENTRY_INDENT = ' '.repeat(4);

const TYPESCRIPT_6 = '6.0.3';

const BELOW_TYPESCRIPT_7 = '<7.0.0';

/**
 * @param {string} range a semver range as written in a manifest
 * @param {string} version an exact version
 * @returns {boolean} what `semver.satisfies(version, range)` returns; throws on a range it cannot read
 */
const doesRangeAdmit = (range, version) => doesSatisfy(version, range);

const refusal = (subject, detail) => `.pnpmfile.cjs: ${subject}\n${detail}`;

const packageId = (manifest) => `${manifest.name}@${manifest.version ?? '?'}`;

/**
 * @param {{ name: string, version?: string, peerDependencies: { typescript: string } }} manifest
 * @param {string} version an exact version
 * @returns {boolean} whether the manifest's typescript peer admits `version`; throws, naming the package, on a range it cannot read
 */
const doesPeerAdmit = (manifest, version) => {
  const declared = manifest.peerDependencies.typescript;
  try {
    return doesRangeAdmit(declared, version);
  } catch (error) {
    throw new Error(
      refusal(
        `${packageId(manifest)} has a typescript peer this hook cannot read`,
        `Its range "${declared}" could not be read: ${error.message}. ` +
          `The install stops rather than guess whether that range admits TypeScript ${version}.`,
      ),
      { cause: error },
    );
  }
};

const blockLines = (text, header, indent) => {
  const lines = text.split('\n');
  const start = lines.indexOf(header);
  if (start === -1) {
    return [];
  }
  const rest = lines.slice(start + 1);
  const end = rest.findIndex(
    (line) =>
      line.trim() !== '' &&
      !line.startsWith(indent) &&
      !line.trimStart().startsWith('#'),
  );
  return end === -1 ? rest : rest.slice(0, end);
};

const EXACT_VERSION = /^\d+\.\d+\.\d+(?:-[\w.]+)?$/u;

/**
 * @param {string} value a YAML value as it follows the key or the list dash
 * @returns {string} the value without a trailing comment or its quotes
 */
const yamlScalar = (value) =>
  value.split('#', 1)[0].trim().replaceAll(/['"]/gu, '');

/**
 * @param {string} workspaceYaml the text of `pnpm-workspace.yaml`
 * @returns {string | null} the lowest version the `build` catalog's `typescript` range names
 */
const catalogTypeScript = (workspaceYaml) => {
  const build = blockLines(workspaceYaml, '  build:', CATALOG_ENTRY_INDENT);
  const line = build.find((entry) =>
    entry.startsWith(`${CATALOG_ENTRY_INDENT}typescript:`),
  );
  if (line === undefined) {
    return null;
  }
  const floor = yamlScalar(line.slice(line.indexOf(':') + 1)).replace(
    /^[\^~>=v]+/,
    '',
  );
  return EXACT_VERSION.test(floor) ? floor : null;
};

/**
 * @param {string} workspaceYaml the text of `pnpm-workspace.yaml`
 * @returns {string[]} the `packages:` globs
 */
const workspaceGlobs = (workspaceYaml) =>
  blockLines(workspaceYaml, 'packages:', '  ')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- '))
    .map((line) => yamlScalar(line.slice(2)));

/**
 * @param {string | null} catalogVersion the `build` catalog's TypeScript floor, as `catalogTypeScript` reads it
 * @returns {boolean} whether the hook leaves every package as published
 */
const isInert = (catalogVersion) =>
  catalogVersion === null || doesSatisfy(catalogVersion, BELOW_TYPESCRIPT_7);

/**
 * @param {{ name: string, peerDependencies?: Record<string, string> }} manifest
 * @param {{ catalogVersion: string | null, workspaceNames: ReadonlySet<string> }} context
 * @returns {boolean}
 */
const doesNeedTypeScript6 = (manifest, { catalogVersion, workspaceNames }) => {
  if (isInert(catalogVersion) || workspaceNames.has(manifest.name)) {
    return false;
  }
  const peers = manifest.peerDependencies ?? {};
  if (peers.eslint !== undefined) {
    return true;
  }
  return (
    peers.typescript !== undefined && !doesPeerAdmit(manifest, catalogVersion)
  );
};

const withoutTypeScript = (record = {}) =>
  Object.fromEntries(
    Object.entries(record).filter(([name]) => name !== 'typescript'),
  );

/**
 * @template {{ name: string, version?: string, dependencies?: Record<string, string>, peerDependencies?: Record<string, string>, peerDependenciesMeta?: Record<string, unknown> }} T
 * @param {T} manifest
 * @returns {T}
 */
const pinTypeScript6 = (manifest) => {
  const declared = manifest.peerDependencies?.typescript;
  if (declared !== undefined && !doesPeerAdmit(manifest, TYPESCRIPT_6)) {
    throw new Error(
      refusal(
        `${packageId(manifest)} has a typescript peer that excludes TypeScript ${TYPESCRIPT_6}`,
        `Its range "${declared}" excludes the TypeScript ${TYPESCRIPT_6} this hook installs in its place. ` +
          'Give it a TypeScript its range admits before installing.',
      ),
    );
  }
  return {
    ...manifest,
    dependencies: {
      ...manifest.dependencies,
      typescript: `npm:typescript@${TYPESCRIPT_6}`,
    },
    peerDependencies: withoutTypeScript(manifest.peerDependencies),
    peerDependenciesMeta: withoutTypeScript(manifest.peerDependenciesMeta),
  };
};

const readManifestName = (directory) => {
  try {
    return JSON.parse(
      readFileSync(path.join(directory, 'package.json'), 'utf8'),
    ).name;
  } catch {
    return undefined;
  }
};

const SKIPPED_DIRECTORIES = new Set(['.git', 'node_modules']);

const childDirectories = (parent) => {
  try {
    return readdirSync(parent, { withFileTypes: true })
      .filter(
        (entry) => entry.isDirectory() && !SKIPPED_DIRECTORIES.has(entry.name),
      )
      .map((entry) => path.join(parent, entry.name));
  } catch {
    return [];
  }
};

const descendants = (directory) => [
  directory,
  ...childDirectories(directory).flatMap((child) => descendants(child)),
];

const segmentPattern = (segment) =>
  new RegExp(
    `^${segment
      .split('*')
      .map((part) => part.replaceAll(/[.+?^${}()|[\]\\]/g, String.raw`\$&`))
      .join('[^/]*')}$`,
    'u',
  );

const expandSegments = (directory, [segment, ...rest]) => {
  if (segment === undefined) {
    return [directory];
  }
  if (segment === '**') {
    return descendants(directory).flatMap((match) =>
      expandSegments(match, rest),
    );
  }
  if (!segment.includes('*')) {
    return expandSegments(path.join(directory, segment), rest);
  }
  const pattern = segmentPattern(segment);
  return childDirectories(directory)
    .filter((child) => pattern.test(path.basename(child)))
    .flatMap((match) => expandSegments(match, rest));
};

const UNSUPPORTED_GLOB = /[?[\]{}]/u;

/**
 * @param {string} rootDirectory the directory holding `pnpm-workspace.yaml`
 * @param {string[]} globs the `packages:` globs, `!` exclusions included
 * @returns {string[]} the directories the globs name, without the excluded ones; throws on a glob using `?`, `[]` or `{}`
 */
const workspaceDirectories = (rootDirectory, globs) => {
  const unsupported = globs.find((glob) => UNSUPPORTED_GLOB.test(glob));
  if (unsupported !== undefined) {
    throw new Error(
      refusal(
        `unsupported workspace glob "${unsupported}"`,
        'This hook reads literal names, `*` and `**` segments, and `!` exclusions. ' +
          'List each directory with those instead.',
      ),
    );
  }
  const expand = (glob) =>
    expandSegments(rootDirectory, glob.replace(/^\.\//u, '').split('/'));
  const excluded = new Set(
    globs
      .filter((glob) => glob.startsWith('!'))
      .flatMap((glob) => expand(glob.slice(1))),
  );
  return globs
    .filter((glob) => !glob.startsWith('!'))
    .flatMap((glob) => expand(glob))
    .filter((directory) => !excluded.has(directory));
};

/**
 * @param {string} rootDirectory the directory holding `pnpm-workspace.yaml`
 * @returns {(manifest: { name: string }) => { name: string }} pnpm's `readPackage` hook
 */
const readPackageAt = (rootDirectory) => {
  const workspaceYaml = readFileSync(
    path.join(rootDirectory, 'pnpm-workspace.yaml'),
    'utf8',
  );
  const catalogVersion = catalogTypeScript(workspaceYaml);
  if (isInert(catalogVersion)) {
    return (manifest) => manifest;
  }
  const context = {
    catalogVersion,
    workspaceNames: new Set(
      [
        readManifestName(rootDirectory),
        ...workspaceDirectories(
          rootDirectory,
          workspaceGlobs(workspaceYaml),
        ).map((directory) => readManifestName(directory)),
      ].filter(Boolean),
    ),
  };
  return (manifest) =>
    doesNeedTypeScript6(manifest, context)
      ? pinTypeScript6(manifest)
      : manifest;
};

module.exports = {
  catalogTypeScript,
  doesNeedTypeScript6,
  doesRangeAdmit,
  pinTypeScript6,
  readPackageAt,
  TYPESCRIPT_6,
  workspaceDirectories,
  workspaceGlobs,
};
