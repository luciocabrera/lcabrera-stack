import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

import { RULE, SKILL, withConformanceRepo } from './conformance-fixtures.mjs';

const require = createRequire(import.meta.url);
const { checkConformance } = require('./conformance-check.cjs');

const messagesAfter = (plant) =>
  withConformanceRepo({}, (repoRoot) => {
    plant(repoRoot);
    return checkConformance({ repoRoot }).findings.map(
      (found) => found.message,
    );
  });

const outside = (repoRoot, relative, contents) => {
  const target = join(repoRoot, 'node_modules', relative);
  mkdirSync(join(target, '..'), { recursive: true });
  writeFileSync(target, contents);
  return target;
};

describe('conformance — artifacts linked in from outside the repository', () => {
  it('passes the fixture with nothing linked', () => {
    expect(messagesAfter(() => undefined)).toEqual([]);
  });

  it('names a skill directory a dependency linked into the skills root', () => {
    const messages = messagesAfter((repoRoot) => {
      outside(repoRoot, 'dep/skills/linked/SKILL.md', SKILL);
      symlinkSync(
        join(repoRoot, 'node_modules/dep/skills/linked'),
        join(repoRoot, '.github/skills/linked'),
      );
    });

    expect(messages).toEqual([
      expect.stringContaining('Symbolic link in .github/skills/linked:'),
    ]);
  });

  it('names a linked rule file the flat scan would otherwise skip', () => {
    const messages = messagesAfter((repoRoot) => {
      symlinkSync(
        outside(repoRoot, 'dep/rules/linked.md', RULE),
        join(repoRoot, '.claude/rules/linked.md'),
      );
    });

    expect(messages).toEqual([
      expect.stringContaining('Symbolic link in .claude/rules/linked.md:'),
    ]);
  });

  it('labels the finding with its root kind and the link path', () => {
    const findings = withConformanceRepo({}, (repoRoot) => {
      symlinkSync(
        outside(repoRoot, 'dep/agents/linked.md', RULE),
        join(repoRoot, '.claude/agents/linked.md'),
      );
      return checkConformance({ repoRoot }).findings.map(({ kind, label }) => ({
        kind,
        label,
      }));
    });

    expect(findings).toEqual([
      { kind: 'subagent', label: '.claude/agents/linked.md' },
    ]);
  });

  it('names a link whose target is gone', () => {
    const messages = messagesAfter((repoRoot) => {
      symlinkSync(
        join(repoRoot, 'node_modules/missing'),
        join(repoRoot, '.github/skills/dangling'),
      );
    });

    expect(messages).toEqual([
      expect.stringContaining('Symbolic link in .github/skills/dangling:'),
    ]);
  });
});
