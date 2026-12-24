/*
 * A created tree whose workspace file the package manager has written to: a
 * default-catalog block appended after the kit's last key when a dependency is
 * added, and exact-version entries appended to the release-age list when an
 * install takes a version younger than the delay. Asserted against a real tree,
 * because the claim is about what `doctor` reports and what `sync` and
 * `init --upgrade` write over it.
 *
 * Usage: `vp run test` in this workspace; exits non-zero on a failing case.
 */

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { runCreate } from './command-create.mjs';
import { runInit } from './command-init.mjs';
import { runDoctor, runSync } from './command-sync.mjs';
import { hashContent, MANIFEST_FILE } from './manifest.mjs';
import { silencedConsole } from './test-fixtures.mjs';

const WORKSPACE_FILE = 'pnpm-workspace.yaml';

const ADDED = '\ncatalog:\n  is-odd: ^3.0.1\n';

const RELEASE_DAY_PINS = [
  "  - '@lcabrera/devkit@0.15.2'",
  "  - '@lcabrera/vite-config@0.21.0'",
  '  - is-odd@3.0.1',
];

const REWRITTEN_PIN = "  - '@lcabrera/devkit@0.15.1 || 0.15.2'";

const LAST_SHIPPED_PATTERN = /^( {2}- lightningcss-win32-\*)$/m;

const scratches = [];

const quietly = (run) => {
  const silenced = silencedConsole(vi);
  try {
    return run();
  } finally {
    silenced.restore();
  }
};

const created = () => {
  const parent = mkdtempSync(join(tmpdir(), 'devkit-consumer-region-'));
  scratches.push(parent);
  quietly(() => runCreate(['demo', '--no-install'], parent));
  const root = join(parent, 'demo');
  const shipped = readFileSync(join(root, WORKSPACE_FILE), 'utf8');
  return { root, shipped };
};

const write = (root, content) =>
  writeFileSync(join(root, WORKSPACE_FILE), content);

const read = (root) => readFileSync(join(root, WORKSPACE_FILE), 'utf8');

const withTypescriptAt = (content, range) =>
  content.replace(/^( {4}typescript: ).*$/m, (_line, key) => `${key}${range}`);

const recordAsWritten = (root, content) => {
  const path = join(root, MANIFEST_FILE);
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  writeFileSync(
    path,
    `${JSON.stringify(
      {
        ...manifest,
        files: { ...manifest.files, [WORKSPACE_FILE]: hashContent(content) },
      },
      undefined,
      2,
    )}\n`,
  );
};

const withPins = (content, pins) =>
  content.replace(LAST_SHIPPED_PATTERN, (line) => [line, ...pins].join('\n'));

const doctor = (root) => quietly(() => runDoctor(['--check'], root));

const across = (root, command) => {
  const before = doctor(root);
  const synced = quietly(() => command(root));
  const content = read(root);
  return { after: doctor(root), before, content, synced };
};

const acrossSync = (root) => across(root, (tree) => runSync([], tree));

const acrossUpgrade = (root) =>
  across(root, (tree) => runInit(['--upgrade'], tree));

afterEach(() => {
  const drained = [...scratches];
  scratches.length = 0;
  for (const root of drained) {
    rmSync(root, { force: true, recursive: true });
  }
});

describe('a dependency added to the default catalog', () => {
  test('leaves doctor --check green', () => {
    const { root, shipped } = created();
    write(root, `${shipped}${ADDED}`);

    expect(doctor(root)).toBe(0);
  });

  test('survives a sync that brings the kit a changed catalog entry', () => {
    const { root, shipped } = created();
    const older = withTypescriptAt(shipped, '^0.0.1');
    write(root, `${older}${ADDED}`);
    recordAsWritten(root, older);

    expect(acrossSync(root)).toEqual({
      after: 0,
      before: 1,
      content: `${shipped}${ADDED}`,
      synced: 0,
    });
  });

  test('does not hide a change to an entry the kit ships', () => {
    const { root, shipped } = created();
    const edited = `${withTypescriptAt(shipped, '^0.0.1')}${ADDED}`;
    write(root, edited);

    expect(acrossSync(root)).toEqual({
      after: 1,
      before: 1,
      content: edited,
      synced: 0,
    });
  });
});

describe('the exact-version entries an install appends to the release-age list', () => {
  test('are appended after the last pattern the kit ships', () => {
    const { shipped } = created();

    expect(withPins(shipped, RELEASE_DAY_PINS)).not.toBe(shipped);
  });

  test('leave doctor --check green on the day of a release', () => {
    const { root, shipped } = created();
    write(root, withPins(shipped, RELEASE_DAY_PINS));

    expect(doctor(root)).toBe(0);
  });

  test('leave it green once an entry is rewritten to hold a second version', () => {
    const { root, shipped } = created();
    write(root, withPins(shipped, [REWRITTEN_PIN]));

    expect(doctor(root)).toBe(0);
  });

  test('do not hide a shipped pattern removed from the list', () => {
    const { root, shipped } = created();
    const removed = withPins(shipped, RELEASE_DAY_PINS).replace(
      "  - '@biomejs/cli-*'\n",
      '',
    );
    write(root, removed);

    expect(doctor(root)).toBe(1);
  });

  test('do not hide a shipped pattern changed in the list', () => {
    const { root, shipped } = created();
    write(
      root,
      withPins(shipped, RELEASE_DAY_PINS).replace(
        "  - '@biomejs/cli-*'",
        "  - '@biomejs/cli-linux-*'",
      ),
    );

    expect(doctor(root)).toBe(1);
  });

  test('do not hide a name pattern added beside them', () => {
    const { root, shipped } = created();
    write(root, withPins(shipped, [...RELEASE_DAY_PINS, "  - '@acme/*'"]));

    expect(doctor(root)).toBe(1);
  });

  test('survive an init --upgrade that brings the kit a changed catalog entry', () => {
    const { root, shipped } = created();
    const older = withTypescriptAt(shipped, '^0.0.1');
    write(root, `${withPins(older, RELEASE_DAY_PINS)}${ADDED}`);
    recordAsWritten(root, older);

    expect(acrossUpgrade(root)).toEqual({
      after: 0,
      before: 1,
      content: `${withPins(shipped, RELEASE_DAY_PINS)}${ADDED}`,
      synced: 0,
    });
  });

  test('survive a sync that brings the kit a changed catalog entry', () => {
    const { root, shipped } = created();
    const older = withTypescriptAt(shipped, '^0.0.1');
    write(root, withPins(older, [REWRITTEN_PIN]));
    recordAsWritten(root, older);

    expect(acrossSync(root)).toEqual({
      after: 0,
      before: 1,
      content: withPins(shipped, [REWRITTEN_PIN]),
      synced: 0,
    });
  });
});
