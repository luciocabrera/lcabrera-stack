import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, test } from 'vite-plus/test';

import { scratchDirectories } from './create-fixtures.mjs';
import { linkSkills, skillsLinkNotice } from './skills-link.mjs';

const scratch = scratchDirectories('devkit-skills-link-');

afterEach(() => {
  scratch.drain();
});

const LINK = join('.claude', 'skills');

const placeSkill = ({ name, root, skillsPath }) => {
  const path = `${skillsPath}/${name}/SKILL.md`;
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), `shipped ${name}`);
  return { path };
};

const repository = (skillsPath = '.github/skills') => {
  const root = scratch.make();
  const entries = ['react-19', 'explorer'].map((name) =>
    placeSkill({ name, root, skillsPath }),
  );
  const run = () => {
    const result = linkSkills({ entries, root, skillsPath });
    return { ...result, notice: skillsLinkNotice({ ...result, skillsPath }) };
  };
  return { root, run };
};

describe('linkSkills', () => {
  test('links the directory Claude Code reads to the placed skills', () => {
    const { root, run } = repository();
    const { notice, outcome } = run();

    expect(outcome).toBe('linked');
    expect(notice).toContain('Linked `.claude/skills` to `.github/skills`');
    expect(readlinkSync(join(root, LINK))).toBe(join('..', '.github/skills'));
    expect(readFileSync(join(root, LINK, 'react-19/SKILL.md'), 'utf8')).toBe(
      'shipped react-19',
    );
  });

  test('says and does nothing once every skill is reachable', () => {
    const { run } = repository();
    run();

    expect(run()).toEqual({
      notice: undefined,
      outcome: 'reachable',
      unreachable: [],
    });
  });

  test('needs no link where the skills are placed there directly', () => {
    const { root, run } = repository('.claude/skills');

    expect(run().outcome).toBe('reachable');
    expect(lstatSync(join(root, LINK)).isSymbolicLink()).toBe(false);
  });

  test('leaves a directory that is there, and says what to do', () => {
    const { root, run } = repository();
    placeSkill({ name: 'mine', root, skillsPath: '.claude/skills' });
    const { notice, outcome } = run();

    expect(outcome).toBe('occupied');
    expect(notice).toContain('explorer, react-19');
    expect(notice).toContain('`paths.skills` to ".claude/skills"');
    expect(readdirSync(join(root, LINK))).toEqual(['mine']);
  });

  test('leaves a link to another directory alone', () => {
    const { root, run } = repository();
    mkdirSync(join(root, 'theirs'));
    mkdirSync(join(root, '.claude'));
    symlinkSync('../theirs', join(root, LINK));

    expect(run().outcome).toBe('occupied');
    expect(readlinkSync(join(root, LINK))).toBe('../theirs');
    expect(readdirSync(join(root, 'theirs'))).toEqual([]);
  });

  test('leaves a file and a dangling link alone', () => {
    const withFile = repository();
    mkdirSync(join(withFile.root, '.claude'));
    writeFileSync(join(withFile.root, LINK), 'theirs');
    const withDangling = repository();
    mkdirSync(join(withDangling.root, '.claude'));
    symlinkSync('../gone', join(withDangling.root, LINK));

    expect(withFile.run().notice).toContain('is not a directory');
    expect(readFileSync(join(withFile.root, LINK), 'utf8')).toBe('theirs');
    expect(withDangling.run().outcome).toBe('blocked');
    expect(readlinkSync(join(withDangling.root, LINK))).toBe('../gone');
  });

  test('links nothing outside the repository', () => {
    const { root, run } = repository();
    const elsewhere = scratch.make();
    symlinkSync(elsewhere, join(root, '.claude'));

    expect(run().outcome).toBe('failed');
    expect(readdirSync(elsewhere)).toEqual([]);
  });

  test.each(['.', '.claude'])('does not link %s into itself', (skillsPath) => {
    const { root, run } = repository(skillsPath);
    const { notice, outcome } = run();

    expect(outcome).toBe('failed');
    expect(notice).toContain('A link could not be created');
    expect(existsSync(join(root, LINK))).toBe(false);
  });

  test('does not link a directory that holds a linked .claude', () => {
    const { root, run } = repository('tools');
    mkdirSync(join(root, 'tools/agent'));
    symlinkSync('tools/agent', join(root, '.claude'));

    expect(run().outcome).toBe('failed');
    expect(readdirSync(join(root, 'tools/agent'))).toEqual([]);
  });

  test('reports a link the file system refuses', () => {
    const { root, run } = repository();
    writeFileSync(join(root, '.claude'), 'a file where a directory goes');

    expect(run()).toMatchObject({
      outcome: 'failed',
      unreachable: ['explorer', 'react-19'],
    });
  });
});
