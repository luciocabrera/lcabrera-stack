/*
 * The check has to tell a compiled `Table` from an uncompiled one, so the
 * bundles below come in both shapes, minified and not. The README build runs
 * `vp`, which a unit test cannot afford: a stand-in writes the page's bundle.
 */

import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import process from 'node:process';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import {
  builtTableFindings,
  compiledTableFindings,
  readmeExampleFindings,
  tableCompilations,
  viteExampleIn,
} from './devkit-tree-compiled-ui.mjs';

const REPO_ROOT = join(import.meta.dirname, '..', '..');

const COMPILED =
  'const Table=e=>{let t=c(2),n;return t[0]===Symbol.for(`react.memo_cache_sentinel`)?(n=j.jsx("div",{"data-testid":`table-scroll-container`}),t[0]=n):n=t[0],n};';

const PLAIN =
  'const Table = () => jsx("div", { "data-testid": "table-scroll-container" });';

const COMPILED_NEIGHBOUR =
  'const Page=()=>{let t=c(1);return t[0]===Symbol.for("react.memo_cache_sentinel")?t[0]=1:t[0]};';

const CONFIG = "import babel from 'vite-plugin-babel';\n\nexport default {};\n";

const README = `\`\`\`ts\nimport { Button } from '@lcabrera/ui';\n\`\`\`\n\n\`\`\`ts\n${CONFIG}\`\`\`\n`;

const scratch = { tree: '' };

const write = (path, content) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};

const inApp = (...path) => join(scratch.tree, 'apps', 'web', ...path);

const readmePath = () => inApp('node_modules', '@lcabrera', 'ui', 'README.md');

const stubVp = (body) => {
  const path = join(scratch.tree, 'bin', 'vp');
  write(path, `#!/bin/sh\n${body}\n`);
  chmodSync(path, 0o755);
  vi.stubEnv('PATH', [dirname(path), process.env.PATH].join(delimiter));
};

const stubBuild = (bundle) => {
  write(join(scratch.tree, 'bundle.js'), bundle);
  stubVp(
    `cp vite.config.ts "${scratch.tree}/config.ts"; mkdir -p dist/assets; cp "${scratch.tree}/bundle.js" dist/assets/`,
  );
};

beforeEach(() => {
  scratch.tree = mkdtempSync(join(tmpdir(), 'devkit-compiled-ui-'));
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(scratch.tree, { force: true, recursive: true });
});

describe('tableCompilations', () => {
  it('reads the function that holds the marker, not the code beside it', () => {
    expect(tableCompilations(COMPILED)).toEqual([true]);
    expect(tableCompilations(`${COMPILED_NEIGHBOUR}${PLAIN}`)).toEqual([false]);
  });

  it('reads each function that holds the marker', () => {
    expect(tableCompilations(`{${COMPILED}}{${PLAIN}}`)).toEqual([true, false]);
  });
});

describe('compiledTableFindings', () => {
  it('passes a bundle whose table is compiled', () => {
    expect(
      compiledTableFindings({ bundle: 'it', sources: ['', COMPILED] }),
    ).toEqual([]);
  });

  it('fails when one of the tables is not compiled', () => {
    expect(
      compiledTableFindings({ bundle: 'it', sources: [COMPILED, PLAIN] })[0],
    ).toContain("without the React Compiler's cache");
  });

  it('fails a bundle with no table rather than passing it', () => {
    expect(
      compiledTableFindings({ bundle: 'it', sources: [COMPILED_NEIGHBOUR] })[0],
    ).toContain('no function in it holds');
  });
});

describe('builtTableFindings', () => {
  it('reads both bundles and names the one that is not compiled', () => {
    write(inApp('build', 'client', 'assets', 'table.js'), COMPILED);
    write(inApp('build', 'server', 'index.js'), PLAIN);

    const findings = builtTableFindings({ tree: scratch.tree });

    expect(findings).toHaveLength(1);
    expect(findings[0]).toContain('apps/web/build/server');
  });

  it('fails a tree that built nothing', () => {
    expect(builtTableFindings({ tree: scratch.tree })).toHaveLength(2);
  });
});

describe('viteExampleIn', () => {
  it('takes the block that sets up Babel and no other', () => {
    expect(viteExampleIn(README)).toBe(CONFIG);
  });

  it("finds the example in the package's own README", () => {
    expect(
      viteExampleIn(
        readFileSync(join(REPO_ROOT, 'packages/ui/README.md'), 'utf8'),
      ),
    ).toContain('babel-plugin-react-compiler');
  });
});

describe('readmeExampleFindings', () => {
  it('builds with the block the installed README holds and removes the page', () => {
    write(readmePath(), README);
    stubBuild(COMPILED);

    expect(readmeExampleFindings({ tree: scratch.tree })).toEqual([]);
    expect(readFileSync(join(scratch.tree, 'config.ts'), 'utf8')).toBe(CONFIG);
    expect(existsSync(inApp('.readme-example'))).toBe(false);
  });

  it('fails when that build leaves the table uncompiled', () => {
    write(readmePath(), README);
    stubBuild(PLAIN);

    expect(readmeExampleFindings({ tree: scratch.tree })[0]).toContain(
      'its README holds',
    );
  });

  it('reports a build that failed', () => {
    write(readmePath(), README);
    stubVp('echo broken; exit 1');

    expect(readmeExampleFindings({ tree: scratch.tree })[0]).toContain(
      'broken',
    );
  });

  it('fails a README with no such block, and one that is not installed', () => {
    expect(readmeExampleFindings({ tree: scratch.tree })).toHaveLength(1);
    write(readmePath(), 'no example\n');
    expect(readmeExampleFindings({ tree: scratch.tree })[0]).toContain(
      'was not built',
    );
  });
});
