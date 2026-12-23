/**
 * Packs the distributed packages, installs them into a repository that holds
 * none of this one's files, and checks that what a consumer receives actually
 * works.
 *
 * Why it cannot be done in place: every workspace here consumes these packages
 * as `workspace:*`, which resolves the source directory and ignores `files`
 * entirely. So the packed artifact — the only thing a consumer ever sees — is
 * exercised by nothing in this repository, and a wrong `files` list is invisible
 * until someone installs it. `@lcabrera/devkit` shipped its whole test suite that
 * way. The scratch directory is under the OS temp root for the same reason: one
 * inside this tree, or inside a worktree of it, inherits the parent's
 * `node_modules` and root config and reports a success it has not earned.
 *
 * The deciding half is `./lib/devkit-tarball.mjs` (pure); this file is the
 * packing, the installing, the executing and the exit code. publint reads each
 * tarball at error level through `./lib/devkit-tarball-publint.mjs`.
 *
 * `@lcabrera/server` is packed for its bin, which runs from `dist`, so this
 * gate reads a build. The workspace packages it depends on are packed and
 * installed beside it, since the registry may not hold the versions it pins.
 *
 * The size gate's planted file is sized from the ceiling the scratch consumer
 * resolves, not from a constant: a fixed plant stops being oversized the moment
 * `gates.scriptSize.ceiling` is raised past it, and the control then proves
 * nothing while still reporting success.
 *
 * Usage: node scripts/verify-devkit-tarball.mjs
 * Exit codes: 0 = a consumer would get a working install, 1 = they would not.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import process from 'node:process';

import { readGates } from '../packages/repo-standards/scripts/config.mjs';
import { runGitStatus } from '../packages/repo-standards/scripts/git-exec.mjs';
import {
  materialisedFailure,
  materialisedModes,
  specifierFindings,
  survivingPlaceholders,
  unreachableSkillFindings,
} from './lib/devkit-tarball-produced.mjs';
import { packedFileReader, packOne, run } from './lib/devkit-pack.mjs';
import { publintGate } from './lib/devkit-tarball-publint.mjs';
import { shimFindings } from './lib/devkit-tarball-shim.mjs';
import {
  binsWithoutNodeFloor,
  binsWithoutShebang,
  binStartupFailure,
  declaredBins,
  failureLine,
  gateProbeFindings,
  inertHooks,
  oversizedScript,
  bareTaskFindings,
  clobberedConfigKeys,
  noCommandsDeclared,
  tarballFindings,
  taskFindings,
} from './lib/devkit-tarball.mjs';

const REPO_ROOT = process.cwd();

const DISTRIBUTED = [
  'devkit',
  'repo-standards',
  'create-lcabrera-stack',
  'server',
];

const INSTALLED_ALONGSIDE = ['api', 'utils'];

const packedPathsOf = (tarball) =>
  run('tar', ['-tzf', tarball], REPO_ROOT)
    .split('\n')
    .filter((line) => line !== '' && !line.endsWith('/'))
    .map((line) => line.replace(/^package\//, ''));

const gitOrFail = ({ args, cwd, step }) => {
  if (runGitStatus({ args, cwd }).status !== 0) {
    throw new Error(
      `the scratch consumer's \`${step}\` did not succeed, so everything after it would have run against a directory that is not a repository`,
    );
  }
};

const scratchConsumer = () => {
  const root = mkdtempSync(join(tmpdir(), 'devkit-tarball-'));
  gitOrFail({ args: ['init', '-q', '.'], cwd: root, step: 'git init' });
  gitOrFail({
    args: ['remote', 'add', 'origin', 'https://example.invalid/x/y.git'],
    cwd: root,
    step: 'git remote add',
  });
  writeFileSync(
    join(root, 'package.json'),
    `${JSON.stringify({ name: 'consumer', private: true, type: 'module', version: '1.0.0' }, undefined, 2)}\n`,
  );
  return root;
};

const HOOKS_PATH = '.githooks';

const initTaskFindings = (consumer) => {
  const binDir = join(consumer, 'node_modules', '.bin');
  return taskFindings({
    availableBins: existsSync(binDir) ? readdirSync(binDir) : [],
    scripts: JSON.parse(readFileSync(join(consumer, 'package.json'), 'utf8'))
      .scripts,
  });
};

const BARE_TASKS = [
  'adr:list',
  'adr:verify',
  'branch:verify',
  'coordination:verify',
  'devkit:check',
  'scripts:verify',
];

const bareTaskFailures = (consumer) =>
  BARE_TASKS.flatMap((name) => {
    try {
      run('npm', ['run', '--silent', name], consumer);
      return [];
    } catch (error) {
      const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim();
      return [
        { detail: output === '' ? error.message : failureLine(output), name },
      ];
    }
  });

const reinitConfigFindings = (consumer) => {
  const path = join(consumer, 'devkit.config.json');
  const before = {
    ...JSON.parse(readFileSync(path, 'utf8')),
    gates: { strayConfigs: { unreadNames: ['.eslintignore'] } },
    publishing: { publicPackageDirs: ['ui'] },
  };
  writeFileSync(path, `${JSON.stringify(before, undefined, 2)}\n`);

  const failure = consumerStepFailure({
    args: ['init', '--force'],
    bin: join(consumer, 'node_modules', '.bin', 'devkit'),
    consumer,
  });
  if (failure.length > 0) return failure;

  return clobberedConfigKeys({
    after: JSON.parse(readFileSync(path, 'utf8')),
    before,
  });
};

const GATE_PLANTS = [
  {
    file: 'planted-exit.mjs',
    name: 'repo-verify-script-exits',
    source: () => 'process.exit(1);\n',
  },
  {
    file: 'scripts/planted-oversized.ts',
    name: 'repo-verify-script-size',
    source: (consumer) =>
      oversizedScript(readGates(consumer).scriptSize.ceiling),
  },
];

const runBin = ({ args = [], bin, consumer }) => {
  try {
    return { output: run(bin, args, consumer), spawned: true, status: 0 };
  } catch (error) {
    return {
      output: `${error.stdout ?? ''}${error.stderr ?? ''}`,
      spawned: error.code !== 'ENOENT',
      status: error.status ?? null,
    };
  }
};

const gateBinFailures = (consumer) =>
  GATE_PLANTS.flatMap(({ file, name, source }) => {
    const bin = join(consumer, 'node_modules', '.bin', name);
    const clean = runBin({ bin, consumer });
    const plantedPath = join(consumer, file);
    mkdirSync(dirname(plantedPath), { recursive: true });
    writeFileSync(plantedPath, source(consumer));
    try {
      const planted = runBin({ bin, consumer });
      return gateProbeFindings({
        clean,
        name,
        planted,
        plantedFile: file,
      });
    } finally {
      rmSync(plantedPath, { force: true });
    }
  });

const binFailures = ({ consumer, manifest }) =>
  declaredBins(manifest).flatMap(({ name }) => {
    let output = '';
    let spawned = true;
    try {
      output = run(
        join(consumer, 'node_modules', '.bin', name),
        ['--help'],
        consumer,
      );
    } catch (error) {
      output = `${error.stdout ?? ''}${error.stderr ?? ''}`;
      spawned = error.code !== 'ENOENT' && output.trim() !== '';
    }
    const failure = binStartupFailure({ name, output, spawned });
    return failure === undefined ? [] : [`${manifest.name}: ${failure}`];
  });

const consumerStepFailure = ({ args, bin, consumer }) => {
  try {
    run(bin, args, consumer);
    return [];
  } catch (error) {
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim();
    const detail = output === '' ? error.message : failureLine(output);
    return [`\`devkit ${args.join(' ')}\` failed in the consumer: ${detail}`];
  }
};

const report = (findings) => {
  for (const finding of findings) process.stderr.write(`  • ${finding}\n`);
  process.stderr.write(
    '\nThis is what a consumer installs. Everything here resolves from the\nworkspace and is ignored at pack time, so only a packed tarball can answer.\n',
  );
};

const main = async () => {
  const staging = mkdtempSync(join(tmpdir(), 'devkit-pack-'));
  const consumer = scratchConsumer();

  try {
    const packed = DISTRIBUTED.map((directory) =>
      packOne({ directory, into: staging, repoRoot: REPO_ROOT }),
    );
    const alongside = INSTALLED_ALONGSIDE.map((directory) =>
      packOne({ directory, into: staging, repoRoot: REPO_ROOT }),
    );

    const contents = packed.flatMap(({ manifest, tarball }) => [
      ...tarballFindings({
        manifest,
        packedPaths: packedPathsOf(tarball),
      }).map((finding) => finding.detail),
      ...binsWithoutShebang({
        manifest,
        readPackedFile: packedFileReader(tarball),
      }),
      ...binsWithoutNodeFloor(manifest),
    ]);

    const publinted = await publintGate({
      into: staging,
      tarballs: packed.map(({ tarball }) => tarball),
    });
    process.stdout.write(publinted.lines.join(''));

    run(
      'npm',
      [
        'install',
        '--no-audit',
        '--no-fund',
        ...[...packed, ...alongside].map((p) => p.tarball),
      ],
      consumer,
    );

    const bins = packed.flatMap(({ manifest }) => [
      ...(noCommandsDeclared(manifest) === undefined
        ? []
        : [noCommandsDeclared(manifest)]),
      ...binFailures({ consumer, manifest }),
    ]);
    const ran = packed.reduce(
      (total, { manifest }) => total + declaredBins(manifest).length,
      0,
    );

    const devkitBin = join(consumer, 'node_modules', '.bin', 'devkit');
    const materialised = [
      ...consumerStepFailure({
        args: ['init', '--profile', 'full'],
        bin: devkitBin,
        consumer,
      }),
      ...initTaskFindings(consumer),
      ...consumerStepFailure({ args: ['sync'], bin: devkitBin, consumer }),
      ...consumerStepFailure({
        args: ['closure', '--shipped'],
        bin: devkitBin,
        consumer,
      }),
      ...survivingPlaceholders(consumer),
      ...specifierFindings(consumer),
      ...materialisedFailure(consumer),
      ...unreachableSkillFindings(consumer),
      ...inertHooks({
        hooksPath: HOOKS_PATH,
        materialised: materialisedModes(consumer),
      }),
      ...reinitConfigFindings(consumer),
      ...shimFindings(consumer),
      ...bareTaskFindings({
        expected: BARE_TASKS,
        failures: bareTaskFailures(consumer),
        scripts: JSON.parse(
          readFileSync(join(consumer, 'package.json'), 'utf8'),
        ).scripts,
      }),
      ...gateBinFailures(consumer),
    ];

    const findings = [
      ...contents,
      ...publinted.findings,
      ...bins,
      ...materialised,
    ];
    if (findings.length > 0) {
      process.stderr.write(
        `\nPacked-tarball gate — ${findings.length} finding(s):\n\n`,
      );
      report(findings);
      process.exitCode = 1;
      return;
    }

    const placed = Object.keys(
      JSON.parse(readFileSync(join(consumer, '.devkit-manifest.json'), 'utf8'))
        .files,
    ).length;
    const tasks = Object.keys(
      JSON.parse(readFileSync(join(consumer, 'package.json'), 'utf8'))
        .scripts ?? {},
    ).length;

    process.stdout.write(
      `Packed-tarball gate passed: ${packed.length} package(s) packed, linted by publint with no error and a planted missing export caught, installed into a scratch repository, ${ran} declared bin(s) ran, \`devkit init\` set up a repository holding none of this — ${placed} file(s) placed, none of them naming a workspace sibling, ${tasks} runnable task(s) wired, ${GATE_PLANTS.length} gate bin(s) proven against a planted violation — and the \`create-lcabrera-stack\` initializer made a committed repository from an empty directory.\n`,
    );
  } finally {
    rmSync(staging, { force: true, recursive: true });
    rmSync(consumer, { force: true, recursive: true });
  }
};

try {
  await main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
