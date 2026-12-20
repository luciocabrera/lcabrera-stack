/*
 * The tarball gate's reading of the skills in a produced tree: each one has to
 * be found in the directory Claude Code reads.
 */

import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import {
  materialisedFailure,
  materialisedModes,
  unreachableSkillFindings,
} from './devkit-tarball-produced.mjs';

const roots = [];

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { force: true, recursive: true });
  }
});

const producedTree = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'devkit-produced-'));
  roots.push(root);
  mkdirSync(join(root, '.github/skills/epic'), { recursive: true });
  mkdirSync(join(root, '.claude'));
  writeFileSync(join(root, '.github/skills/epic/SKILL.md'), 'epic');
  writeFileSync(join(root, '.devkit-manifest.json'), JSON.stringify({ files }));
  return root;
};

const EPIC = { '.github/skills/epic/SKILL.md': 'hash' };

describe('unreachableSkillFindings', () => {
  it('reports a placed skill the agent directory does not reach', () => {
    expect(unreachableSkillFindings(producedTree(EPIC))).toEqual([
      'the skill `epic` is placed where `.claude/skills` does not reach it',
    ]);
  });

  it('passes once the link is there, and the link is not read as a file', () => {
    const root = producedTree(EPIC);
    symlinkSync('../.github/skills', join(root, '.claude/skills'));

    expect(unreachableSkillFindings(root)).toEqual([]);
    expect(materialisedFailure(root)).toEqual([]);
    expect(materialisedModes(root).map(({ path }) => path)).not.toContain(
      '.claude/skills',
    );
  });

  it('names a skill by its directory, at any depth, and no other file', () => {
    expect(
      unreachableSkillFindings(
        producedTree({
          'kit/epic/SKILL.md': 'hash',
          'kit/epic/references/notes.md': 'hash',
        }),
      ),
    ).toEqual([
      'the skill `epic` is placed where `.claude/skills` does not reach it',
    ]);
  });

  it('reports a directory of that name with no skill file in it', () => {
    const root = producedTree(EPIC);
    mkdirSync(join(root, '.claude/skills/epic'), { recursive: true });

    expect(unreachableSkillFindings(root)).toHaveLength(1);
  });

  it('treats a tree with no skill in it as a finding', () => {
    expect(unreachableSkillFindings(producedTree({}))).toEqual([
      'the manifest records no skill, so none could be looked for',
    ]);
  });
});
