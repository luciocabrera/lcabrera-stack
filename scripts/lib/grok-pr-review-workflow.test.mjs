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
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vite-plus/test';
import { parse } from 'yaml';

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

  it('does not fail the job when the CLI reports it is not signed in', () => {
    const source = yaml();
    const step = stepBlock(source, RUN_STEP);
    expect(step).toContain('id: subscription');
    expect(step).toContain('set -euo pipefail');
    expect(step).toContain(
      `head -n 1 "\${log_dir}/cli.log" | grep -q '^Not signed in\\.'`,
    );
    expect(step).toContain(`--deny "Read(\${log_dir}/**)"`);
    expect(step).toContain(`--deny "Edit(\${log_dir}/**)"`);
    expect(stepBlock(source, SUBMIT_STEP)).toContain(
      "if: steps.subscription.outputs.signed_in == 'true'",
    );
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

const sandboxes = [];

afterEach(() => {
  for (const dir of sandboxes.splice(0)) {
    rmSync(dir, { force: true, recursive: true });
  }
});

const runStep = ({ exitCode, output }) => {
  const root = mkdtempSync(join(tmpdir(), 'grok-pr-review-step-'));
  sandboxes.push(root);
  const bin = join(root, 'bin');
  const workspace = join(root, 'workspace');
  const runnerTemp = join(root, 'runner-temp');
  for (const dir of [
    bin,
    runnerTemp,
    join(workspace, '.github', 'workflows'),
  ]) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(
    join(workspace, '.github', 'workflows', 'grok-pr-review.prompt.md'),
    'prompt\n',
  );
  writeFileSync(
    join(bin, 'grok'),
    `#!/usr/bin/env bash\nprintf '%s' "$STUB_OUTPUT"\nexit "$STUB_EXIT"\n`,
  );
  chmodSync(join(bin, 'grok'), 0o755);
  const githubOutput = join(root, 'github-output');
  writeFileSync(githubOutput, '');
  const result = spawnSync('bash', ['-c', runScript()], {
    cwd: workspace,
    encoding: 'utf8',
    env: {
      ...process.env,
      GITHUB_OUTPUT: githubOutput,
      GITHUB_WORKSPACE: workspace,
      PATH: `${bin}:${process.env.PATH}`,
      PR_NUMBER: '1',
      REPOSITORY: 'owner/repo',
      RUNNER_TEMP: runnerTemp,
      STUB_EXIT: String(exitCode),
      STUB_OUTPUT: output,
    },
  });
  return {
    leftInRunnerTemp: readdirSync(runnerTemp),
    leftInWorkspace: readdirSync(workspace).filter(
      (name) => !['.github', 'grok-subscription-prompt.md'].includes(name),
    ),
    output: readFileSync(githubOutput, 'utf8'),
    status: result.status,
  };
};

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

  it('writes the log outside the checkout and removes it', () => {
    const run = runStep({ exitCode: 1, output: 'Not signed in.\n' });
    expect(run.leftInWorkspace).toEqual([]);
    expect(run.leftInRunnerTemp).toEqual([]);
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
      `group: grok-pr-review-\${{ github.event.pull_request.number }}`,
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
