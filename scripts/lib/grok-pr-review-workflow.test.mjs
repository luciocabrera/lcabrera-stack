/**
 * The subscription reviewer must stay on account auth, on a CLI this
 * repository pins, and must post from a step the model does not run.
 * A later edit that adds an API key, a marketplace action, or hands the
 * model the write token would leave the rest of the suite green.
 * `0xr3ngar` is the owner of grok-build-review-action, the marketplace
 * action ADR-116 alternative 4 rejects. The executable workflow must not
 * name it.
 *
 * Governed by .claude/rules/scripts.md.
 */
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
} from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vite-plus/test';
import { parse } from 'yaml';

import {
  createFixtureRoots,
  writeIn,
} from '../../packages/repo-standards/scripts/repo-fixtures.mjs';
import { readRepoFile, stepBlock, stepEnvValue } from './workflow-inspect.mjs';

const WORKFLOW = '.github/workflows/grok-pr-review.yml';
const RUN_STEP = 'Run the Grok subscription review';
const SUBMIT_STEP =
  'Submit the review against the head this run was triggered for';
const INSTALL_STEP = 'Install the pinned Grok CLI';

const expr = (inner) => `\${{ ${inner} }}`;

const yaml = () => readRepoFile(WORKFLOW);

const executable = (source) =>
  source
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n');

describe('the subscription review does not use an API key', () => {
  it('reads GROK_AUTH_JSON, posts with GITHUB_TOKEN, and names no API key', () => {
    const source = executable(yaml());
    expect(source).toContain('secrets.GROK_AUTH_JSON');
    expect(source).toContain('secrets.GITHUB_TOKEN');
    expect(source).not.toContain('XAI_API_KEY');
    expect(source).not.toContain('xai-api-key');
    expect(source).not.toContain('xai_api_key');
    expect(source).not.toContain('0xr3ngar');
    expect(source).not.toContain('issues:');
  });

  it('fails closed when GROK_AUTH_JSON is empty', () => {
    const step = stepBlock(yaml(), 'Write the Grok session');
    expect(step).toBeDefined();
    expect(stepEnvValue(step, 'GROK_AUTH_JSON')).toBe(
      expr('secrets.GROK_AUTH_JSON'),
    );
    expect(step).toContain('GROK_AUTH_JSON is empty');
  });

  it('checks out the merge ref and does not persist the job token', () => {
    const step = stepBlock(
      yaml(),
      'Check out the merge ref for this pull request',
    );
    expect(step).toContain('persist-credentials: false');
    expect(step).not.toContain('github.event.pull_request.head.sha');
  });

  it('keeps the session file out of the model tools', () => {
    const step = stepBlock(yaml(), RUN_STEP);
    expect(step).not.toContain('GROK_AUTH_JSON');
    expect(stepEnvValue(step, 'GROK_AUTH_JSON')).toBeUndefined();
    for (const rule of [
      'Read(**/.grok/**)',
      'Read(~/.grok/**)',
      'Edit(**/.grok/**)',
      'Edit(~/.grok/**)',
      'Edit(**/scripts/**)',
      'Edit(**/packages/**)',
    ]) {
      expect(step, rule).toContain(`--deny '${rule}'`);
    }
  });

  it('does not hand the model step a GitHub token', () => {
    const step = stepBlock(yaml(), RUN_STEP);
    expect(stepEnvValue(step, 'GITHUB_TOKEN')).toBe("''");
    expect(stepEnvValue(step, 'GH_TOKEN')).toBe("''");
    expect(step).toContain("--tools 'read_file,grep,list_dir,search_replace'");
    expect(step).not.toContain('run_terminal_command');
  });

  it('posts from submit-pr-review.mjs with GITHUB_TOKEN', () => {
    const step = stepBlock(yaml(), SUBMIT_STEP);
    expect(step).toBeDefined();
    expect(step).toContain('scripts/submit-pr-review.mjs');
    expect(stepEnvValue(step, 'GH_TOKEN')).toBe(expr('secrets.GITHUB_TOKEN'));
  });
});

const runScript = () =>
  parse(yaml()).jobs.review.steps.find((step) => step.name === RUN_STEP).run;

const roots = createFixtureRoots('grok-pr-review-step-');

afterEach(() => {
  roots.removeAll();
});

const STUB_GROK = `#!/usr/bin/env bash
printf '%s' "$STUB_OUTPUT"
exit "$STUB_EXIT"
`;

const STUB_TEE = `#!/usr/bin/env bash
printf '%s\\n' "$1" >> "$TEE_RECORD"
PATH="\${PATH#*:}" tee "$@"
exit "$STUB_TEE_EXIT"
`;

const runStep = ({ exitCode, output, teeExit = 0 }) => {
  const root = roots.make();
  const write = writeIn(root);
  const workspace = join(root, 'workspace');
  const runnerTemp = join(root, 'runner-temp');
  mkdirSync(runnerTemp);
  write('workspace/.github/workflows/grok-pr-review.prompt.md', 'prompt\n');
  write('bin/grok', STUB_GROK);
  write('bin/tee', STUB_TEE);
  write('github-output', '');
  write('tee-record', '');
  chmodSync(join(root, 'bin', 'grok'), 0o755);
  chmodSync(join(root, 'bin', 'tee'), 0o755);
  const result = spawnSync('bash', ['-c', runScript()], {
    cwd: workspace,
    encoding: 'utf8',
    env: {
      ...process.env,
      GITHUB_OUTPUT: join(root, 'github-output'),
      GITHUB_WORKSPACE: workspace,
      PATH: `${join(root, 'bin')}:${process.env.PATH}`,
      PR_NUMBER: '1',
      REPOSITORY: 'owner/repo',
      RUNNER_TEMP: runnerTemp,
      STUB_EXIT: String(exitCode),
      STUB_OUTPUT: output,
      STUB_TEE_EXIT: String(teeExit),
      TEE_RECORD: join(root, 'tee-record'),
    },
  });
  return {
    logs: readFileSync(join(root, 'tee-record'), 'utf8')
      .split('\n')
      .filter(Boolean),
    output: readFileSync(join(root, 'github-output'), 'utf8'),
    runnerTemp,
    status: result.status,
  };
};

describe('a signed-out CLI does not fail the job', () => {
  it('denies the model the log and gates the submit step on the result', () => {
    const source = yaml();
    const step = stepBlock(source, RUN_STEP);
    expect(step).toContain('id: subscription');
    expect(step).toContain("--deny 'Read(**/grok-subscription-cli/**)'");
    expect(step).toContain("--deny 'Edit(**/grok-subscription-cli/**)'");
    expect(stepBlock(source, SUBMIT_STEP)).toContain(
      "if: steps.subscription.outputs.signed_in == 'true'",
    );
  });
});

describe('the model step, run against a stub CLI', () => {
  it('passes and records signed_in=false when the first line is the sign-in error', () => {
    const run = runStep({
      exitCode: 1,
      output: 'Not signed in. To authenticate without a browser, run:\n',
    });
    expect(run.status).toBe(0);
    expect(run.output).toBe('signed_in=false\n');
  });

  it('keeps a non-zero status when the phrase is on a later line', () => {
    const run = runStep({
      exitCode: 1,
      output: 'Reviewing the diff\nNot signed in. quoted from the diff\n',
    });
    expect(run.status).toBe(1);
    expect(run.output).toBe('signed_in=true\n');
  });

  it('propagates any other failure status', () => {
    const run = runStep({ exitCode: 3, output: 'Error: quota exceeded\n' });
    expect(run.status).toBe(3);
    expect(run.output).toBe('signed_in=true\n');
  });

  it('passes and records signed_in=true when the CLI succeeds', () => {
    const run = runStep({ exitCode: 0, output: 'Not signed in.\n' });
    expect(run.status).toBe(0);
    expect(run.output).toBe('signed_in=true\n');
  });

  it('writes the log under RUNNER_TEMP and removes it', () => {
    const run = runStep({ exitCode: 1, output: 'Not signed in.\n' });
    expect(run.logs).toHaveLength(1);
    expect(run.logs[0].startsWith(`${run.runnerTemp}/`)).toBe(true);
    expect(run.logs[0].endsWith('/grok-subscription-cli/cli.log')).toBe(true);
    expect(existsSync(run.logs[0])).toBe(false);
    expect(readdirSync(run.runnerTemp)).toEqual([]);
  });

  it('fails without recording a sign-out when tee cannot write the log', () => {
    const run = runStep({
      exitCode: 0,
      output: 'Not signed in.\n',
      teeExit: 1,
    });
    expect(run.status).toBe(1);
    expect(run.output).toBe('');
  });

  it('returns the tee status when grok also reports a sign-out', () => {
    const run = runStep({
      exitCode: 1,
      output: 'Not signed in.\n',
      teeExit: 2,
    });
    expect(run.status).toBe(2);
    expect(run.output).toBe('');
  });
});

describe('the CLI is pinned', () => {
  it('names a version and a linux-x86_64 digest', () => {
    const source = yaml();
    expect(source).toContain("GROK_VERSION: '1.0.60'");
    expect(source).toContain(
      "GROK_SHA256: '10e6af64b24724fc1074c373e906b9ad121110044dddcbd97ad43c3a25f96d5f'",
    );
    const install = stepBlock(source, INSTALL_STEP) ?? '';
    for (const needle of [
      'sha256sum -c',
      'linux-x86_64',
      "--proto '=https'",
      '--tlsv1.2',
    ]) {
      expect(install, needle).toContain(needle);
    }
    expect(install).not.toContain('install.sh');
  });
});

describe('runs are bounded', () => {
  it('skips drafts and pull requests from another repository', () => {
    expect(yaml()).toContain(
      'if: github.event.pull_request.draft == false && github.event.pull_request.head.repo.full_name == github.repository',
    );
  });

  it('cancels a superseded run without cancelling the catalog review', () => {
    const source = yaml();
    expect(source).toContain(
      `group: grok-pr-review-${expr('github.event.pull_request.number')}`,
    );
    expect(source).toContain('cancel-in-progress: true');
    expect(source).not.toContain('group: grok-review-');
  });

  it('does not use pull_request_target', () => {
    expect(executable(yaml())).not.toContain('pull_request_target');
  });

  it('tells the operator how to create the secret', () => {
    const source = yaml();
    expect(source).toContain('cat ~/.grok/auth.json');
    expect(source).toContain(
      'Settings → Secrets and variables → Actions → New repository secret',
    );
    expect(source).toContain(
      'gh secret set GROK_AUTH_JSON < ~/.grok/auth.json',
    );
  });

  it('names the same-repo secret path and the decision that owns it', () => {
    const source = yaml();
    expect(source).toContain('ADR-135');
    expect(source).toContain('A same-repo branch can edit this file');
  });
});
