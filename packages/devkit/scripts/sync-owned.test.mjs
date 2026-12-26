/*
 * An `AGENTS.md` or `CLAUDE.md` a repository already had is its own to write:
 * the kit leaves it, records nothing about it, and never counts it as drift.
 *
 * Usage: `vp run test` in this workspace; exits non-zero on a failing case.
 */

import { describe, expect, test } from 'vite-plus/test';

import { renderPlan } from './command-materialise.mjs';
import { DEFAULT_CONFIG } from './config.mjs';
import {
  emptyManifest,
  hashContent,
  isAcknowledgeable,
  isRecorded,
  isReported,
  isWritten,
} from './manifest.mjs';
import { manifestAfter, planSync } from './sync.mjs';

const AGENTS = { content: 'the kit’s text', path: 'instructions/AGENTS.md' };
const RULE = { content: 'a rule', path: 'rules/typescript.md' };

const planFor = ({ asset = AGENTS, onDisk, recorded }) => {
  const target = asset === AGENTS ? 'AGENTS.md' : '.claude/rules/typescript.md';
  return planSync({
    assets: [asset],
    config: DEFAULT_CONFIG,
    manifest: {
      files: recorded === undefined ? {} : { [target]: hashContent(recorded) },
    },
    onDiskHash: () => (onDisk === undefined ? undefined : hashContent(onDisk)),
  });
};

describe('an instruction file at the repository root', () => {
  test('is placed where there is none', () => {
    const [entry] = planFor({});
    expect(entry).toMatchObject({ path: 'AGENTS.md', state: 'added' });
  });

  test('goes where the other root files go unless the config says otherwise', () => {
    expect(DEFAULT_CONFIG.paths.instructions).toBe(DEFAULT_CONFIG.paths.root);
  });

  test('is the repository’s own where one was already there', () => {
    const [entry] = planFor({ onDisk: 'our text' });

    expect(entry.state).toBe('owned');
    expect(isWritten(entry.state)).toBe(false);
    expect(isReported(entry.state)).toBe(false);
    expect(isRecorded(entry.state)).toBe(false);
    expect(isAcknowledgeable(entry.state)).toBe(false);
  });

  test('stays the repository’s own after a sync and another edit', () => {
    const entries = planFor({ onDisk: 'our text' });
    const manifest = manifestAfter({
      entries,
      previous: emptyManifest('1.0.0'),
      version: '1.0.0',
    });

    expect(manifest.files).toEqual({});
    const [again] = planFor({ onDisk: 'our text, edited' });
    expect(again.state).toBe('owned');
  });

  test('is named in the report, so the reader knows it was not placed', () => {
    expect(renderPlan(planFor({ onDisk: 'our text' }))).toMatch(
      /owned\s+AGENTS\.md {2}\(left alone — your own file, which this kit does not check\)/,
    );
  });

  test('is still reported when the kit placed it and it was edited', () => {
    const [entry] = planFor({
      onDisk: 'edited',
      recorded: AGENTS.content,
    });
    expect(entry.state).toBe('modified');
  });
});

test('a file at any other placed path is still a conflict', () => {
  const [entry] = planFor({ asset: RULE, onDisk: 'our rule' });
  expect(entry.state).toBe('conflict');
});
