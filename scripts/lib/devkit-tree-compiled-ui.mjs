/**
 * The created-tree gates' check that the React Compiler reached the installed
 * `@lcabrera/ui`. The compiler skips `node_modules` unless a config names the
 * package, and an uncompiled component builds, serves and renders exactly as a
 * compiled one, so nothing else in the gates sees it stop (#2243). It reads the
 * client and the server bundle the tree's own build wrote, then builds a small
 * page with the Vite example from the README the installed package ships.
 */

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

import { parseSync } from 'vite-plus';

import { execute, readIfPresent } from './devkit-tree-run.mjs';
import { taskFindings } from './devkit-workspace.mjs';

const TABLE_MARKER = 'table-scroll-container';

const COMPILED_MARKER = 'react.memo_cache_sentinel';

const APP = 'apps/web';

const CLIENT_BUNDLE = 'build/client/assets';

const SERVER_BUNDLE = 'build/server';

const UI_README = 'node_modules/@lcabrera/ui/README.md';

const EXAMPLE = '.readme-example';

const EXAMPLE_BUNDLE = 'dist/assets';

const EXAMPLE_PLUGIN = 'vite-plugin-babel';

const FENCE = '```';

const TYPESCRIPT = 'ts\n';

const EXAMPLE_FILES = {
  'index.html': '<script type="module" src="./main.ts"></script>\n',
  'main.ts':
    "import { Table } from '@lcabrera/ui';\n\nglobalThis.table = Table;\n",
};

const childrenOf = (node) =>
  Object.values(node)
    .flat()
    .filter((value) => typeof value?.type === 'string');

const functionsHolding = ({ marker, node, source }) => {
  if (!source.slice(node.start, node.end).includes(marker)) return [];
  const inner = childrenOf(node).flatMap((child) =>
    functionsHolding({ marker, node: child, source }),
  );
  if (!node.type.includes('Function')) return inner;
  return inner.some(Boolean) ? inner : [node];
};

/**
 * @param {{ code: string, file: string }} script
 * @returns {boolean[]}
 */
export const tableCompilations = ({ code, file }) =>
  functionsHolding({
    marker: TABLE_MARKER,
    node: parseSync(file, code).program,
    source: code,
  }).map(({ end, start }) => code.slice(start, end).includes(COMPILED_MARKER));

/**
 * @param {{ bundle: string,
 *           scripts: ReadonlyArray<{ code: string, file: string }> }} args
 * @returns {string[]}
 */
export const compiledTableFindings = ({ bundle, scripts }) => {
  const compilations = scripts
    .filter(({ code }) => code.includes(TABLE_MARKER))
    .flatMap((script) => tableCompilations(script));
  if (compilations.length === 0) {
    return [
      `no function in ${bundle} holds \`${TABLE_MARKER}\`, so nothing shows whether the React Compiler reached the installed \`@lcabrera/ui\``,
    ];
  }
  return compilations.every(Boolean)
    ? []
    : [
        `${bundle} holds the installed \`@lcabrera/ui\`'s \`Table\` without the React Compiler's cache (\`${COMPILED_MARKER}\`): the compiler skipped the package, which it does to every file under \`node_modules\` its \`sources\` option does not accept`,
      ];
};

const scriptsIn = (directory) =>
  existsSync(directory)
    ? readdirSync(directory, { recursive: true })
        .filter((file) => file.endsWith('.js'))
        .map((file) => ({
          code: readFileSync(join(directory, file), 'utf8'),
          file,
        }))
    : [];

/**
 * @param {{ tree: string }} args
 * @returns {string[]}
 */
export const builtTableFindings = ({ tree }) =>
  [CLIENT_BUNDLE, SERVER_BUNDLE].flatMap((bundle) =>
    compiledTableFindings({
      bundle: `the created tree's \`${APP}/${bundle}\``,
      scripts: scriptsIn(join(tree, APP, bundle)),
    }),
  );

/**
 * @param {string} readme
 * @returns {string | undefined}
 */
export const viteExampleIn = (readme) =>
  readme
    .split(FENCE)
    .find(
      (block) => block.startsWith(TYPESCRIPT) && block.includes(EXAMPLE_PLUGIN),
    )
    ?.slice(TYPESCRIPT.length);

/**
 * @param {{ tree: string }} args
 * @returns {string[]}
 */
export const readmeExampleFindings = ({ tree }) => {
  const app = join(tree, APP);
  const config = viteExampleIn(readIfPresent(join(app, UI_README)) ?? '');
  if (config === undefined) {
    return [
      `the installed \`${UI_README}\` has no \`ts\` block naming \`${EXAMPLE_PLUGIN}\`, so its Vite example was not built`,
    ];
  }
  const example = join(app, EXAMPLE);
  mkdirSync(example, { recursive: true });
  try {
    const files = { ...EXAMPLE_FILES, 'vite.config.ts': config };
    for (const [name, content] of Object.entries(files)) {
      writeFileSync(join(example, name), content);
    }
    const built = taskFindings({
      label: "vp build (with the Vite example from `@lcabrera/ui`'s README)",
      ...execute({ args: ['build'], command: 'vp', cwd: example }),
    });
    return built.length > 0
      ? built
      : compiledTableFindings({
          bundle: 'a page built with the Vite example from its README',
          scripts: scriptsIn(join(example, EXAMPLE_BUNDLE)),
        });
  } finally {
    rmSync(example, { force: true, recursive: true });
  }
};
