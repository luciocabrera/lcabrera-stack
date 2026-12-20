/*
 * What `init` leaves in a repository that already holds an app: a trunk, a test
 * command and skills that are right for it, and nothing of its own replaced.
 *
 * Run against real git repositories, because the trunk is read from refs and a
 * hand-written `.git` directory has none.
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { runInit } from './command-init.mjs';
import { git, quietlyWith, scratchDirectories } from './create-fixtures.mjs';

const scratch = scratchDirectories('devkit-existing-app-');

afterEach(() => {
  scratch.drain();
});

const IDENTITY = ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid'];

const commitIn = (root) =>
  git([...IDENTITY, 'commit', '--quiet', '--allow-empty', '-m', 'x'], root);

const writeJson = ({ name, root, value }) =>
  writeFileSync(join(root, name), `${JSON.stringify(value)}\n`);

const appOn = ({ branch, manifest = {}, topic }) => {
  const root = scratch.make();
  git(['init', '--quiet', '--initial-branch', branch, '.'], root);
  writeJson({ name: 'package.json', root, value: manifest });
  if (topic !== undefined) {
    commitIn(root);
    git(['checkout', '--quiet', '-b', topic], root);
  }
  return root;
};

const init = (root, ...flags) => {
  const { code, printed } = quietlyWith(vi, () => runInit(flags, root));
  const config = JSON.parse(
    readFileSync(join(root, 'devkit.config.json'), 'utf8'),
  );
  return { code, config, printed };
};

describe('the trunk init records', () => {
  test.each(['main', 'master'])(
    'is %s on a topic branch with no remote',
    (branch) => {
      const { config, printed } = init(appOn({ branch, topic: 'fix/1-x' }));

      expect(config.conventions.defaultBranch).toBe(branch);
      expect(printed).toContain(`Recorded \`${branch}\``);
      expect(printed).toContain('a branch this repository has');
    },
  );

  test("is the remote's default branch in a clone", () => {
    const upstream = appOn({ branch: 'develop', topic: 'main' });
    git(['checkout', '--quiet', 'develop'], upstream);
    const root = join(scratch.make(), 'clone');
    git(['clone', '--quiet', upstream, root], upstream);
    git(['checkout', '--quiet', '-b', 'fix/1-x'], root);
    const { config, printed } = init(root);

    expect(config.conventions.defaultBranch).toBe('develop');
    expect(printed).toContain("the remote's default branch");
  });

  test('is the unborn branch of a repository with no commit', () => {
    const { config } = init(appOn({ branch: 'master' }));

    expect(config.conventions.defaultBranch).toBe('master');
  });

  test('is the branch checked out when nothing else answers, and warns', () => {
    const { config, printed } = init(appOn({ branch: 'dev', topic: 'fix/1' }));

    expect(config.conventions.defaultBranch).toBe('fix/1');
    expect(printed).toContain('If this is a topic branch');
  });
});

const VITE_CONFIG_WITH_TEST_TASK = [
  "import { defineConfig } from 'vite-plus';",
  '',
  "export default defineConfig({ run: { tasks: { test: { command: 'vp test run' } } } });",
  '',
].join('\n');

const INSTALLED_VITE_PLUS = dirname(
  createRequire(import.meta.url).resolve('vite-plus/package.json'),
);

const withVitePlusInstalled = (root) => {
  mkdirSync(join(root, 'node_modules'));
  symlinkSync(
    INSTALLED_VITE_PLUS,
    join(root, 'node_modules', 'vite-plus'),
    'junction',
  );
};

const initWith = (manifest) => init(appOn({ branch: 'main', manifest }));

describe('the test command init records', () => {
  test('runs Vite+ itself when there is no test script, and says so', () => {
    const { config, printed } = initWith({
      devDependencies: { 'vite-plus': '1' },
    });

    expect(config.commands.test).toBe('vp test run');
    expect(printed).toContain('commands.test is `vp test run`');
  });

  test('runs the test script when there is one, and says nothing', () => {
    const { config, printed } = initWith({
      devDependencies: { 'vite-plus': '1' },
      scripts: { test: 'vp test run --coverage' },
    });

    expect(config.commands.test).toBe('vp run test');
    expect(printed).not.toContain('commands.test');
  });

  test('runs the test task Vite+ reads from vite.config when no script has the name', () => {
    const root = appOn({
      branch: 'main',
      manifest: { devDependencies: { 'vite-plus': '1' } },
    });
    writeFileSync(join(root, 'vite.config.ts'), VITE_CONFIG_WITH_TEST_TASK);
    withVitePlusInstalled(root);
    const { config, printed } = init(root);

    expect(config.commands.test).toBe('vp run test');
    expect(printed).not.toContain('commands.test');
  });

  test('runs Vite+ itself when vite.config defines no test task', () => {
    const root = appOn({
      branch: 'main',
      manifest: { devDependencies: { 'vite-plus': '1' } },
    });
    writeFileSync(
      join(root, 'vite.config.ts'),
      "import { defineConfig } from 'vite-plus';\n\nexport default defineConfig({});\n",
    );
    withVitePlusInstalled(root);
    const { config } = init(root);

    expect(config.commands.test).toBe('vp test run');
  });
});

describe('init --upgrade in an initialised app', () => {
  test('keeps the trunk and the commands the app set, and links the skills', () => {
    const root = appOn({ branch: 'main', topic: 'fix/1-x' });
    writeJson({
      name: 'devkit.config.json',
      root,
      value: {
        commands: { test: 'make test' },
        conventions: { defaultBranch: 'release' },
      },
    });
    const { code, config, printed } = init(root, '--upgrade');

    expect(code).toBe(0);
    expect(config.conventions.defaultBranch).toBe('release');
    expect(config.commands.test).toBe('make test');
    expect(config.commands.install).toBe('npm ci');
    expect(printed).toContain('test: kept "make test"');
    expect(printed).not.toContain('commands.test is');
    expect(existsSync(join(root, '.claude/skills/react-19/SKILL.md'))).toBe(
      true,
    );
  });
});

describe('the test command a second run infers', () => {
  const reinitialised = ({ config, flag }) => {
    const root = appOn({ branch: 'main' });
    if (config !== undefined) {
      writeJson({ name: 'devkit.config.json', root, value: config });
    }
    return init(root, flag);
  };

  test.each([
    ['a config with other commands', { commands: { check: 'make check' } }],
    ['a config with no commands', { profile: 'agent' }],
    ['no config', undefined],
  ])('is announced on an upgrade from %s', (_, config) => {
    const { printed } = reinitialised({ config, flag: '--upgrade' });

    expect(printed).toContain('commands.test is `node --test`');
  });

  test('is announced when --force replaces the one that was set', () => {
    const { config, printed } = reinitialised({
      config: { commands: { test: 'make test' } },
      flag: '--force',
    });

    expect(config.commands.test).toBe('node --test');
    expect(printed).toContain('commands.test is `node --test`');
  });
});

describe('the skills init places', () => {
  test('never replace the ones in an existing directory, and say so', () => {
    const root = appOn({ branch: 'main' });
    const own = join(root, '.claude/skills/mine');
    mkdirSync(own, { recursive: true });
    writeFileSync(join(own, 'SKILL.md'), 'mine');
    const { code, printed } = init(root);

    expect(code).toBe(0);
    expect(readFileSync(join(own, 'SKILL.md'), 'utf8')).toBe('mine');
    expect(existsSync(join(root, '.claude/skills/react-19'))).toBe(false);
    expect(printed).toContain('Your `.claude/skills` was left as it is');
  });
});
