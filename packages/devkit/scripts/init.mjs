/*
 * The decisions `devkit init` makes, with no filesystem in them.
 *
 * Why a separate module: `init` is the one command that runs when nothing is
 * set up yet, so it is also the one with the least to check its work against.
 * Keeping the judgement here — what to refuse, what to infer, which tasks to
 * write, and when the run failed — means every branch is reachable from a test
 * that passes it literal values, rather than only from a real empty repository.
 *
 * The effects live in `command-init.mjs`.
 */

import { doesProfileIncludeRung } from './config.mjs';

/**
 * A repository that already holds a config was initialised before, and the
 * second run is the dangerous one: it would overwrite a consumer's command map
 * and their chosen profile with inferred guesses. Refusing is not caution for
 * its own sake — `sync` is the command for an already-initialised repository,
 * and it is the one that knows how to leave local edits alone.
 *
 * Not being a git repository is refused for a different reason: the manifest
 * and the acceptance record are tracked files, and the hooks the `repo` rung
 * places are only ever run by git. Materialising them outside a repository
 * produces a directory that looks set up and is inert.
 *
 * @param {{ configExists: boolean, force?: boolean, isGitRepository: boolean,
 *           manifestExists: boolean }} args
 * @returns {string | undefined} the refusal, or `undefined` to proceed
 */
export const initRefusal = ({
  configExists,
  force = false,
  isGitRepository,
  manifestExists,
  upgrade = false,
}) => {
  if (!isGitRepository) {
    return 'init: not a git repository — run `git init` first, or run init in the repository root.';
  }
  if (force || upgrade) return;
  if (configExists) {
    return 'init: devkit.config.json is already here — this repository is initialised. Run `devkit sync` to materialise, `devkit init --upgrade` to add config a newer version infers, or --force to rewrite it.';
  }
  if (manifestExists) {
    return 'init: a devkit manifest is already here — this repository is initialised. Run `devkit sync` to materialise, `devkit init --upgrade` to add config a newer version infers, or --force to start over.';
  }
};

const RUNNERS = [
  {
    // `vp` is a project dependency, so installing it is the step that was about
    // to run. The action resolves the version from the repository's own
    // manifest and lockfile, which is why it is preferred to a pinned global
    // install: a version written here would go stale the day the consumer bumps
    // theirs, silently and with nothing to catch it. `run-install: false`
    // because the install step below is the one that runs.
    ciSetup: [
      '- name: Set up Vite+',
      '  uses: voidzero-dev/setup-vp@18364cd6654b7cbd8e66ce9e864c858e19681f28',
      '  with:',
      '    run-install: false',
    ],
    commands: {
      audit: 'vp pm audit --level moderate',
      check: 'vp check',
      install: 'vp install',
      run: 'vp run',
    },
    detect: ({ dependencies }) => dependencies.has('vite-plus'),
    name: 'vite-plus',
    ownTestRun: 'vp test run',
    taskCommands: { audit: 'deps:audit', test: 'test:all' },
  },
  {
    commands: {
      audit: 'pnpm audit --audit-level moderate',
      check: 'pnpm run check',
      install: 'pnpm install --frozen-lockfile',
      run: 'pnpm run',
    },
    detect: ({ files }) =>
      files.has('pnpm-lock.yaml') || files.has('pnpm-workspace.yaml'),
    execute: 'pnpm exec',
    name: 'pnpm',
  },
  {
    commands: {
      audit: 'yarn npm audit --severity moderate',
      check: 'yarn run check',
      install: 'yarn install --immutable',
      run: 'yarn run',
    },
    detect: ({ files }) => files.has('yarn.lock'),
    execute: 'yarn run',
    name: 'yarn',
  },
  {
    // Not on the runner image, and corepack does not provide it.
    ciSetup: [
      '- name: Set up Bun',
      '  uses: oven-sh/setup-bun@0c5077e51419868618aeaa5fe8019c62421857d6 # v2.2.0',
    ],
    commands: {
      audit: 'bun audit',
      check: 'bun run check',
      install: 'bun install --frozen-lockfile',
      run: 'bun run',
    },
    detect: ({ files }) => files.has('bun.lockb') || files.has('bun.lock'),
    execute: 'bunx',
    name: 'bun',
    ownTestRun: 'bun test',
  },
  {
    commands: {
      audit: 'npm audit --audit-level moderate',
      check: 'npm run check',
      install: 'npm ci',
      run: 'npm run',
    },
    detect: () => true,
    execute: 'npx',
    name: 'npm',
    ownTaskRun: 'npm test',
  },
];

export const declaredDependencies = (manifest) => [
  ...Object.keys(manifest?.dependencies ?? {}),
  ...Object.keys(manifest?.devDependencies ?? {}),
];

const FALLBACK_RUNNER = 'npm';

/**
 * The runner a `npm_config_user_agent` names, if this kit knows it.
 *
 * A package manager sets that variable for whatever it launches, and it is the
 * only evidence there is in a tree with no lockfile and no dependencies yet —
 * which is every tree `create` makes. It is deliberately not consulted when
 * anything real was detected: a lockfile is a fact about the repository, while
 * the launching agent is a fact about one command someone typed.
 *
 * @param {string | undefined} userAgent
 * @returns {string | undefined}
 */
export const runnerFromUserAgent = (userAgent = '') => {
  const [named] = userAgent.split('/', 1);
  return RUNNERS.some((candidate) => candidate.name === named)
    ? named
    : undefined;
};

const TEST_TASK = 'test';

const TEST_RUNNERS = [
  { dependency: 'vitest', run: 'vitest run' },
  { dependency: 'jest', run: 'jest' },
];

const NODE_TEST_RUN = 'node --test';

const testRunWithoutTask = ({ dependencies, runner }) => {
  const declared = TEST_RUNNERS.find(({ dependency }) =>
    dependencies.has(dependency),
  );
  return declared === undefined || runner.execute === undefined
    ? (runner.ownTestRun ?? NODE_TEST_RUN)
    : `${runner.execute} ${declared.run}`;
};

const testCommandFor = ({ dependencies, runner, tasks }) =>
  tasks.has(TEST_TASK)
    ? (runner.ownTaskRun ?? `${runner.commands.run} ${TEST_TASK}`)
    : testRunWithoutTask({ dependencies, runner });

const hasTestTask = ({ runner, tasks }) =>
  tasks.has(TEST_TASK) || tasks.has(runner.taskCommands?.test);

/**
 * @param {{ dependencies: Set<string>, runner: object, tasks: Set<string> }} args
 * @returns {Record<string, string>}
 */
const commandsFor = ({ dependencies, runner, tasks }) => ({
  ...runner.commands,
  test: testCommandFor({ dependencies, runner, tasks }),
  ...Object.fromEntries(
    Object.entries(runner.taskCommands ?? {})
      .filter(([, task]) => tasks.has(task))
      .map(([key, task]) => [key, `${runner.commands.run} ${task}`]),
  ),
});

/**
 * @param {{ dependencies?: Iterable<string>, files?: Iterable<string>,
 *           tasks?: Iterable<string>, userAgent?: string }} args
 * @returns {{ ciSetup: string[], commands: Record<string, string>,
 *   hasTestTask: boolean, name: string }}
 */
export const inferRunner = ({
  dependencies = [],
  files = [],
  tasks = [],
  userAgent,
} = {}) => {
  const context = {
    dependencies: new Set(dependencies),
    files: new Set(files),
  };
  const taskNames = new Set(tasks);
  const detected = RUNNERS.find((candidate) => candidate.detect(context));
  const named =
    detected.name === FALLBACK_RUNNER
      ? runnerFromUserAgent(userAgent)
      : undefined;
  const runner =
    named === undefined
      ? detected
      : RUNNERS.find((candidate) => candidate.name === named);
  return {
    ciSetup: [...(runner.ciSetup ?? [])],
    commands: commandsFor({
      dependencies: context.dependencies,
      runner,
      tasks: taskNames,
    }),
    hasTestTask: hasTestTask({ runner, tasks: taskNames }),
    name: runner.name,
  };
};

/**
 * Whether this run records `conventions.defaultBranch`.
 *
 * One predicate, asked by both the write and the notice that reports it, because
 * the two disagreeing is the bug it was extracted for: an upgrade whose config
 * has no `defaultBranch` — a hand-written one, or any config predating the key —
 * DOES record a trunk, and a notice keyed on `--upgrade` withheld the sentence
 * saying so. `trunk.mjs` falls back to the branch checked out, and that consumer
 * is on a topic branch, since a config change arrives by PR under the standards
 * this kit ships — so an unreported guess is a trunk the gates then fail against.
 *
 * @param {{ defaultBranch?: string, existing?: object, upgrade?: boolean }} args
 */
export const isDefaultBranchRecorded = ({
  defaultBranch,
  existing = {},
  upgrade = false,
}) =>
  defaultBranch !== undefined &&
  defaultBranch !== '' &&
  (!upgrade || existing.conventions?.defaultBranch === undefined);

/**
 * The config `init` writes, layered OVER whatever is already there.
 *
 * `devkit.config.json` is **shared** with the gate runtime — `@lcabrera/repo-standards`
 * reads `conventions`, `registers`, `gates` and `publishing` from the same file,
 * deliberately, because it is one consumer's data and two files invite drift.
 * So writing a freshly-built object over it does not rewrite devkit's part of
 * the config; it deletes everyone else's. A consumer who had set
 * `registers.adrHomes` or `gates.strayConfigs.unreadNames` lost them to a
 * `--force` re-init — on exactly the repository the flag is documented for, the
 * one that has had time to be customised.
 *
 * `paths` is preserved for the same reason even though devkit owns it: nothing
 * here writes it, so replacing the file would silently return a custom layout to
 * the defaults.
 *
 * What `--force` does rewrite is `commands`, `profile`, and the trunk — devkit's
 * own answers, which is what the flag is for.
 *
 * `conventions.defaultBranch` is written **because** it has a default. That
 * default is `main`, and `git init` still produces `master` unless
 * `init.defaultBranch` says otherwise — so a consumer who took the default
 * failed the branch gate and the coordination gate on their own trunk, on day
 * one. Recording the trunk that is actually there costs one line and removes
 * both. It is merged into any existing `conventions` rather than replacing it,
 * so `sharedBranchesDir` survives beside it.
 *
 * @param {{ commands: Record<string, string>, defaultBranch?: string,
 *           existing?: object, profile: string }} args
 */
export const initialConfig = ({
  ciSetup = [],
  commands,
  defaultBranch,
  existing = {},
  profile,
  upgrade = false,
}) => {
  const merged = upgrade
    ? { ...commands, ...existing.commands }
    : { ...commands };
  return {
    ...existing,
    ...(ciSetup.length > 0 &&
      (!upgrade || existing.ci?.setup === undefined) && {
        ci: { ...existing.ci, setup: ciSetup },
      }),
    commands: Object.fromEntries(
      Object.entries(merged).toSorted(([left], [right]) =>
        left.localeCompare(right),
      ),
    ),
    ...(isDefaultBranchRecorded({ defaultBranch, existing, upgrade }) && {
      conventions: { ...existing.conventions, defaultBranch },
    }),
    profile,
  };
};

/**
 * What an upgrade deliberately did not touch, so the run can say so.
 *
 * `init` tells a consumer to check the commands it guessed and correct the ones
 * that are wrong, so an upgrade that silently re-guessed them would undo the one
 * thing it asked for — and `--force` does exactly that, which is why it is not
 * the upgrade path. Reported rather than merely skipped: a key kept at a value
 * the current version would no longer infer is the one place a consumer might
 * genuinely want to look.
 *
 * @param {{ commands: Record<string, string>, existing?: object }} args
 * @returns {string[]} `key: kept "…" (would infer "…")`, in key order
 */
export const upgradeKeptCommands = ({ commands, existing = {} }) =>
  Object.entries(existing.commands ?? {})
    .filter(
      ([key, value]) => commands[key] !== undefined && commands[key] !== value,
    )
    .map(
      ([key, value]) =>
        `${key}: kept "${value}" (would infer "${commands[key]}")`,
    )
    .toSorted((left, right) => left.localeCompare(right));

/**
 * The `ci.setup` an upgrade left as the consumer wrote it, beside the steps this
 * version would have set up.
 *
 * Printed in full rather than named, because the difference that matters is
 * invisible in a summary: the steps pin their actions by commit sha, so a later
 * devkit shipping a new sha — a supply-chain fix being the likely reason — is a
 * change a consumer keeping their own block would otherwise never be shown.
 *
 * @param {{ ciSetup?: string[], existing?: object }} args
 * @returns {string[]} the report lines, empty when nothing was kept
 */
export const upgradeKeptCiSetup = ({ ciSetup = [], existing = {} }) => {
  const kept = existing.ci?.setup;
  if (
    kept === undefined ||
    ciSetup.length === 0 ||
    (Array.isArray(kept) &&
      kept.length === ciSetup.length &&
      kept.every((line, index) => line === ciSetup[index]))
  ) {
    return [];
  }
  return [
    'ci.setup: kept your steps. This version would have set up:',
    ...ciSetup.map((line) => `  ${line}`),
  ];
};

const BLUEPRINT = 'blueprint';

export const GATE_TASKS = {
  'adr:list': { args: ['--list'], bin: 'repo-verify-adrs', rung: 'repo' },
  'adr:new': { bin: 'repo-adr', rung: 'repo' },
  'adr:verify': { bin: 'repo-verify-adrs', rung: 'repo' },
  'branch:verify': { bin: 'repo-verify-branch', rung: 'agent' },
  'commands:verify': {
    bin: 'repo-verify-commands',
    needs: BLUEPRINT,
    rung: 'monorepo',
  },
  'commit:verify': { bin: 'repo-verify-commit', rung: 'agent' },
  'coordination:close': { bin: 'repo-close-claim', rung: 'agent' },
  'coordination:verify': { bin: 'repo-verify-claims', rung: 'agent' },
  'deps:audit': {
    bin: 'repo-verify-deps-audit',
    input: 'vp pm audit --json',
    needs: BLUEPRINT,
    rung: 'monorepo',
  },
  'devkit:check': { args: ['doctor', '--check'], bin: 'devkit', rung: 'agent' },
  'devkit:sync': { args: ['sync'], bin: 'devkit', rung: 'agent' },
  'issue:verify': { bin: 'repo-verify-issue', rung: 'repo' },
  'pr:verify': { bin: 'repo-verify-pr', rung: 'repo' },
  'scripts:verify': { bin: 'repo-verify-script-size', rung: 'repo' },
};

/** @returns {string[]} */
export const gateBinNames = () => [
  ...new Set(Object.values(GATE_TASKS).map((task) => task.bin)),
];

const commandLine = ({ args = [], bin, input }) => {
  const line = [bin, ...args].join(' ');
  return input === undefined ? line : `${input} | ${line}`;
};

const rungTasks = (profile) =>
  Object.entries(GATE_TASKS).filter(([, task]) =>
    doesProfileIncludeRung({ profile, rung: task.rung }),
  );

/**
 * Every gate task the rung wires, whether or not its command resolves.
 *
 * The bins are not filtered here, because a task already in a manifest has to
 * be reconciled — updated, or removed when this kit stops shipping it —
 * whatever is installed on the machine the run happens on. Which of them may be
 * WRITTEN where the manifest holds none is the separate question
 * `withheldTasks` answers.
 *
 * @param {{ profile: string }} args
 * @returns {Record<string, string>}
 */
export const tasksFor = ({ profile }) =>
  Object.fromEntries(
    rungTasks(profile).map(([name, task]) => [name, commandLine(task)]),
  );

/**
 * The rung's tasks that need something only the blueprint places.
 *
 * `commands:verify` reads the command reference this kit ships, and that
 * document names the blueprint's own tasks — so in a repository that has not
 * taken the blueprint the gate is red the day it is wired, over a section
 * describing tasks its own prose says arrive with `create`. A gate travels with
 * what it checks.
 *
 * @param {{ profile: string }} args
 * @returns {string[]}
 */
export const blueprintDependentTasks = ({ profile }) =>
  rungTasks(profile)
    .filter(([, task]) => task.needs === BLUEPRINT)
    .map(([name]) => name);

/**
 * The rung's tasks whose bin is not installed here.
 *
 * A task naming a bin the consumer does not have is the same failure the rung
 * tagging avoids, arriving by a different route: the gate runtime is an
 * optional half of this kit, and a repository that took only the materialiser
 * would otherwise be given a dozen tasks that all exit with a
 * command-not-found.
 *
 * @param {{ availableBins: Iterable<string>, profile: string }} args
 * @returns {string[]}
 */
export const withheldTasks = ({ availableBins, profile }) => {
  const available = new Set(availableBins);
  return rungTasks(profile)
    .filter(([, task]) => !available.has(task.bin))
    .map(([name]) => name);
};

export const unmetCommandKeys = (entries) =>
  [
    ...new Set(
      entries
        .filter((entry) => entry.state === 'unresolved')
        .flatMap((entry) => entry.missing),
    ),
  ].toSorted((left, right) => left.localeCompare(right));

/**
 * Why the run failed, or `undefined` if it did not.
 *
 * Both branches exist because both have already happened to a gate in this kit:
 * a command that packs and installs and asserts nothing passes on an empty
 * artifact, and a profile nobody validated materialises nothing while reporting
 * a clean run. An `init` that reports success over a repository it did not set
 * up is the same failure, and it is the one nobody would go back and check.
 *
 * The vacuous test is `planned`, not `written`, and the difference is a real
 * case rather than a nicety: on a `--force` re-init every file already matches,
 * so each entry classifies `current` and nothing is written. Reading that as
 * failure reported "this repository has not been set up" over one that is fully
 * set up — reachable straight from this command's own advice to create a
 * `package.json` and "re-run with --force". `planned` is zero only when the
 * profile placed nothing at all, which is the failure meant here.
 *
 * @param {{ planned: number, unmet: string[] }} args
 * @returns {string | undefined}
 */
export const initFailure = ({ planned, unmet }) => {
  if (unmet.length > 0) {
    return `init: ${unmet.length} command(s) the selected profile needs are not configured: ${unmet.join(', ')}.\nThe files that use them were not written. Add them to devkit.config.json under "commands", then run devkit sync.`;
  }
  if (planned === 0) {
    return 'init: nothing was materialised. The selected profile placed no files, so this repository has not been set up.';
  }
};

export const placedHooksPath = ({ entries, hooksPath }) =>
  entries.some((entry) => entry.path.startsWith(`${hooksPath}/`))
    ? hooksPath
    : undefined;

const TRUNK_SOURCES = {
  'checked-out':
    'the branch checked out, because the repository has no remote default branch, no `main` and no `master`. If this is a topic branch, fix conventions.defaultBranch before the branch gate runs',
  existing:
    'a branch this repository has, because no remote default branch is recorded here. If your trunk is another branch, fix conventions.defaultBranch',
  remote: "the remote's default branch",
};

/**
 * @param {{ added: string[], defaultBranch?: string, hooksPath?: string,
 *           profile: string, recordedTrunk?: boolean, runner: string,
 *           skillsNotice?: string, skipped: string[], testGuess?: string,
 *           trunkSource?: 'checked-out' | 'existing' | 'remote',
 *           upgrade?: boolean, written: number }} args
 */
export const initSummary = ({
  added,
  defaultBranch,
  hooksPath,
  profile,
  recordedTrunk = false,
  runner,
  skillsNotice,
  skipped,
  testGuess,
  trunkSource = 'checked-out',
  upgrade = false,
  written,
}) => {
  const lines = [
    `${upgrade ? 'Upgraded' : 'Initialised'} for the "${profile}" profile: ${written} file(s) materialised, ${added.length} task(s) added.`,
    upgrade
      ? `Only what was missing was added; anything already in devkit.config.json was kept as you wrote it.`
      : `Commands were inferred for ${runner} — check them in devkit.config.json and correct any that are wrong.`,
  ];
  if (testGuess !== undefined) {
    lines.push(
      `There is no \`test\` script to run, so commands.test is \`${testGuess}\`. If your tests run another way, correct it.`,
    );
  }
  if (skillsNotice !== undefined) lines.push(skillsNotice);
  if (hooksPath !== undefined) {
    lines.push(
      `The hooks are in \`${hooksPath}/\` and git will NOT run them until you point it there:\n  git config core.hooksPath ${hooksPath}\nUntil you do, they are silently skipped and the gates they carry are absent.`,
    );
  }
  if (recordedTrunk) {
    lines.push(
      `Recorded \`${defaultBranch}\` as this repository's trunk: ${TRUNK_SOURCES[trunkSource]}.`,
    );
  }
  if (skipped.length > 0) {
    lines.push(
      `Left your own task(s) alone: ${skipped.join(', ')}. Wire them to the gates yourself if you want them checked.`,
    );
  }
  return lines.join('\n');
};
