/**
 * Pure helpers for the published-surface gate (verify-publish-surface.mjs).
 *
 * Separated from the CLI so the mapping rules can be unit-tested without
 * touching the filesystem — `test:scripts` covers this file. The CLI keeps the
 * effects: reading manifests, checking `dist`, writing `package.json`.
 *
 * In scope means published publicly AND builds, derived rather than listed so
 * adding a `build` script enrols a package automatically. A package may omit
 * `build` on purpose — one whose identity is tied to its source path, which is
 * what StyleX themes do — and is gated by its own workspace check instead.
 *
 * Two traps live in the export-target mapping and nowhere else. Node matches
 * export conditions in the order they are written, so `types` must be the first
 * key or a resolver can take `default` and never look for the declarations; the
 * gate serialises the mapped object straight into the manifest with `--write`,
 * so the key order written here is the order that ships, and the colocated
 * suite compares with `toEqual`, which is key-order-insensitive. And the source
 * extension is dropped rather than `.ts` specifically, because a package
 * exporting ESLint flat configs exports `.mjs` and tsdown builds those too —
 * stripping only `.ts` produced `x.mjs.d.mts`, which resolves for nobody.
 */

export const isBuiltPublicPackage = (manifest) =>
  manifest.scripts?.build !== undefined &&
  manifest.publishConfig?.access === 'public';

/** @param {string} sourceTarget */
export const toBuiltPaths = (sourceTarget) => {
  const built = sourceTarget
    .replace(/^\.\/src\//, './dist/')
    .replace(/\.(?:tsx?|mts|mjs|js)$/, '');
  return { types: `${built}.d.mts`, default: `${built}.mjs` };
};

export const diffSubpaths = ({ published, source }) => ({
  extra: published.filter((subpath) => !source.includes(subpath)),
  missing: source.filter((subpath) => !published.includes(subpath)),
});

export const isPublishedTargetCorrect = ({ published, sourceTarget }) => {
  const expected = toBuiltPaths(sourceTarget);
  return (
    published?.default === expected.default &&
    published?.types === expected.types
  );
};

export const buildPublishExports = (exports_) =>
  Object.fromEntries(
    Object.entries({ ...exports_ }).map(([subpath, sourceTarget]) => [
      subpath,
      toBuiltPaths(sourceTarget),
    ]),
  );

export const collectTargets = (target) => {
  if (typeof target === 'string') {
    return [target];
  }
  return target === null || typeof target !== 'object'
    ? []
    : Object.values(target).flatMap((value) => collectTargets(value));
};

const toTarballPath = (target) =>
  target.startsWith('./') ? target.slice(2) : target;

export const isSourceTarget = (target) =>
  target.startsWith('./src/') ||
  target.endsWith('.ts') ||
  target.endsWith('.tsx');

const targetProblems = ({ files, label, subpath, target }) => {
  const problems = collectTargets(target)
    .filter((value) => isSourceTarget(value))
    .map(
      (path) =>
        `${label}: the packed tarball exports \`${subpath}\` as ${path} — a TypeScript source file, which Node refuses to load from node_modules (ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING). Only \`publishConfig.exports\` swaps src for dist, and only pnpm applies it.`,
    );
  const absent = collectTargets(target)
    .filter((path) => !isSourceTarget(path) && !path.includes('*'))
    .filter((path) => !files.includes(toTarballPath(path)))
    .map(
      (path) =>
        `${label}: the packed tarball exports \`${subpath}\` as ${path}, which is not in the tarball — \`files\` does not ship it, or the build did not produce it.`,
    );
  return [...problems, ...absent];
};

const isBuiltSource = (path) =>
  /\.(?:tsx?|mts|mjs|js)$/.test(path) && !/\.d\.m?ts$/.test(path);

const isBundledDependency = (path) => path.split('/').includes('node_modules');

const bundledDependencyProblems = ({ files, label }) => {
  const bundled = files.filter((path) => isBundledDependency(path));
  return bundled.length === 0
    ? []
    : [
        `${label}: the packed tarball holds ${String(bundled.length)} file(s) under a node_modules directory, starting with ${bundled[0]}. That is a copy of a dependency, downloaded by every installer and reached by no \`exports\` entry: a build inlines an import that neither \`dependencies\` nor \`peerDependencies\` names. Declare the import, or keep the file that pulls it in out of the build's entries.`,
      ];
};

const missingDeclarationProblems = ({ files, label, sourceFiles }) => {
  const shipped = new Set(files);
  const missing = sourceFiles
    .filter((path) => isBuiltSource(path))
    .map((path) => toBuiltPaths(`./src/${path}`))
    .filter(
      (built) =>
        shipped.has(toTarballPath(built.default)) &&
        !shipped.has(toTarballPath(built.types)),
    )
    .map((built) => toTarballPath(built.types));
  return missing.length === 0
    ? []
    : [
        `${label}: the packed tarball ships the JavaScript but not the declaration of ${String(missing.length)} module(s): ${missing.join(', ')}. The build can leave a declaration out and still exit 0 — build the package again, then rerun this check.`,
      ];
};

/**
 * @param {{
 *   files: any,
 *   label: any,
 *   packedExports: any,
 *   sourceExports: any,
 *   sourceFiles?: readonly string[],
 * }} options
 */
export const packedSurfaceProblems = ({
  files,
  label,
  packedExports,
  sourceExports,
  sourceFiles = [],
}) => {
  const { extra, missing } = diffSubpaths({
    published: Object.keys({ ...packedExports }),
    source: Object.keys({ ...sourceExports }),
  });
  return [
    ...missing.map(
      (subpath) =>
        `${label}: \`${subpath}\` is in \`exports\` but absent from the packed tarball's \`exports\` — a consumer could not import it. Run with --write.`,
    ),
    ...extra.map(
      (subpath) =>
        `${label}: the packed tarball exports \`${subpath}\`, which \`exports\` no longer has — it was renamed or removed. Run with --write.`,
    ),
    ...Object.entries({ ...packedExports }).flatMap(([subpath, target]) =>
      targetProblems({ files, label, subpath, target }),
    ),
    ...bundledDependencyProblems({ files, label }),
    ...missingDeclarationProblems({ files, label, sourceFiles }),
  ];
};
