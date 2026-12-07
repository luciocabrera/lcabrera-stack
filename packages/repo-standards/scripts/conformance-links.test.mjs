import { mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

import { RULE, SKILL, withConformanceRepo } from './conformance-fixtures.mjs';

const require = createRequire(import.meta.url);
const { checkConformance } = require('./conformance-check.cjs');

const messagesAfter = (plant, files = {}) =>
  withConformanceRepo(files, (repoRoot) => {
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

  it('names a linked SKILL.md inside a real skill directory', () => {
    const messages = messagesAfter((repoRoot) => {
      mkdirSync(join(repoRoot, '.github/skills/nested'));
      symlinkSync(
        outside(
          repoRoot,
          'dep/skills/nested/SKILL.md',
          SKILL.replace('name: demo', 'name: nested'),
        ),
        join(repoRoot, '.github/skills/nested/SKILL.md'),
      );
    });

    expect(messages).toEqual([
      expect.stringContaining(
        'Symbolic link in .github/skills/nested/SKILL.md:',
      ),
    ]);
  });

  it('names a SKILL.md linked to a directory instead of reading it', () => {
    const messages = messagesAfter((repoRoot) => {
      mkdirSync(join(repoRoot, '.github/skills/dirlink'));
      mkdirSync(join(repoRoot, 'node_modules/dep/skills/folder'), {
        recursive: true,
      });
      symlinkSync(
        join(repoRoot, 'node_modules/dep/skills/folder'),
        join(repoRoot, '.github/skills/dirlink/SKILL.md'),
      );
    });

    expect(messages).toEqual([
      expect.stringContaining(
        'Symbolic link in .github/skills/dirlink/SKILL.md:',
      ),
    ]);
  });

  it.each(['.claude/skills', '.agents/skills'])(
    'names a link pnpm makes in a real %s directory',
    (dir) => {
      const messages = messagesAfter((repoRoot) => {
        outside(repoRoot, 'dep/skills/linked/SKILL.md', SKILL);
        mkdirSync(join(repoRoot, dir), { recursive: true });
        symlinkSync(
          join(repoRoot, 'node_modules/dep/skills/linked'),
          join(repoRoot, dir, 'linked'),
        );
      });

      expect(messages).toHaveLength(1);
      expect(messages[0]).toMatch(`Symbolic link in ${dir}/linked:`);
      expect(messages[0]).toContain("pnpm approve '!<package>'");
    },
  );

  it('reports a link once when .claude/skills resolves to the skill root', () => {
    const messages = messagesAfter((repoRoot) => {
      symlinkSync(
        join(repoRoot, '.github/skills'),
        join(repoRoot, '.claude/skills'),
      );
      symlinkSync(
        join(repoRoot, 'node_modules/missing'),
        join(repoRoot, '.github/skills/linked'),
      );
    });

    expect(messages).toEqual([
      expect.stringContaining('Symbolic link in .github/skills/linked:'),
    ]);
  });

  it('names .claude/skills when it links into a dependency', () => {
    const messages = messagesAfter((repoRoot) => {
      outside(repoRoot, 'dep/skills/linked/SKILL.md', SKILL);
      symlinkSync(
        join(repoRoot, 'node_modules/dep/skills'),
        join(repoRoot, '.claude/skills'),
      );
    });

    expect(messages).toHaveLength(1);
    expect(messages[0]).toMatch('Symbolic link in .claude/skills:');
    expect(messages[0]).toContain("pnpm approve '!<package>'");
  });

  it('names a skill folder reached through a linked parent', () => {
    const messages = messagesAfter((repoRoot) => {
      outside(repoRoot, 'dep/agents/skills/linked/SKILL.md', SKILL);
      symlinkSync(
        join(repoRoot, 'node_modules/dep/agents'),
        join(repoRoot, '.agents'),
      );
    });

    expect(messages).toEqual([
      expect.stringContaining('Symbolic link in .agents/skills:'),
    ]);
  });

  it('names a linked root and reads nothing through it', () => {
    const messages = messagesAfter((repoRoot) => {
      outside(repoRoot, 'dep/rules/broken.md', '# no frontmatter\n');
      rmSync(join(repoRoot, '.claude/rules'), { recursive: true });
      symlinkSync(
        join(repoRoot, 'node_modules/dep/rules'),
        join(repoRoot, '.claude/rules'),
      );
    });

    expect(messages).toHaveLength(1);
    expect(messages[0]).toMatch('Symbolic link in .claude/rules:');
    expect(messages[0]).toContain(
      'Commit the file itself, or remove the link.',
    );
  });

  it('names a linked skill root and reads no skill through it', () => {
    const messages = messagesAfter((repoRoot) => {
      outside(repoRoot, 'dep/skills/bad/SKILL.md', '# no frontmatter\n');
      rmSync(join(repoRoot, '.github/skills'), { recursive: true });
      symlinkSync(
        join(repoRoot, 'node_modules/dep/skills'),
        join(repoRoot, '.github/skills'),
      );
    });

    expect(messages).toEqual([
      expect.stringContaining('Symbolic link in .github/skills:'),
    ]);
  });

  it('accepts a root that links to a root the repository adds', () => {
    const messages = messagesAfter(
      (repoRoot) => {
        rmSync(join(repoRoot, '.github/skills'), { recursive: true });
        symlinkSync(
          join(repoRoot, 'shipped/skills'),
          join(repoRoot, '.github/skills'),
        );
      },
      {
        'devkit.config.json': JSON.stringify({
          gates: {
            harness: {
              additionalRoots: [{ dir: 'shipped/skills', kind: 'skill' }],
            },
          },
        }),
        'shipped/skills/demo/SKILL.md': SKILL,
      },
    );

    expect(messages).toEqual([]);
  });

  it('reports a link once when the repository adds .claude/skills itself', () => {
    const messages = messagesAfter(
      (repoRoot) => {
        symlinkSync(
          join(repoRoot, 'node_modules/missing'),
          join(repoRoot, '.claude/skills/linked'),
        );
      },
      {
        '.claude/skills/demo/SKILL.md': SKILL,
        'devkit.config.json': JSON.stringify({
          gates: {
            harness: {
              additionalRoots: [{ dir: '.claude/skills', kind: 'skill' }],
            },
          },
        }),
      },
    );

    expect(messages).toEqual([
      expect.stringContaining('Symbolic link in .claude/skills/linked:'),
    ]);
  });

  it.each(['.claude/skills', '.agents/skills', '.claude/rules'])(
    'names %s when it links to nothing',
    (dir) => {
      const messages = messagesAfter((repoRoot) => {
        rmSync(join(repoRoot, dir), { force: true, recursive: true });
        mkdirSync(join(repoRoot, dir, '..'), { recursive: true });
        symlinkSync(
          join(repoRoot, 'node_modules/missing'),
          join(repoRoot, dir),
        );
      });

      expect(messages).toEqual([
        expect.stringContaining(`Symbolic link in ${dir}:`),
      ]);
    },
  );

  it('reports a linked directory once without reading inside it', () => {
    const messages = messagesAfter((repoRoot) => {
      outside(repoRoot, 'dep/skills/deep/inner/SKILL.md', SKILL);
      symlinkSync(
        join(repoRoot, 'node_modules/dep/skills/deep'),
        join(repoRoot, '.github/skills/deep'),
      );
    });

    expect(messages).toHaveLength(1);
  });

  it('names pnpm only for a link in the skill root', () => {
    const messages = messagesAfter((repoRoot) => {
      outside(repoRoot, 'dep/skills/linked/SKILL.md', SKILL);
      symlinkSync(
        join(repoRoot, 'node_modules/dep/skills/linked'),
        join(repoRoot, '.github/skills/linked'),
      );
      symlinkSync(
        outside(repoRoot, 'dep/rules/linked.md', RULE),
        join(repoRoot, '.claude/rules/linked.md'),
      );
    });

    expect(messages).toEqual([
      expect.stringMatching(
        /^Symbolic link in \.github\/skills\/linked:.*pnpm approve/,
      ),
      expect.stringMatching(
        /^Symbolic link in \.claude\/rules\/linked\.md:.*Commit the file itself, or remove the link\.$/,
      ),
    ]);
  });

  it('lists the links in a root in name order', () => {
    const messages = messagesAfter((repoRoot) => {
      for (const name of ['alpha', 'omega', 'beta']) {
        symlinkSync(
          join(repoRoot, 'node_modules/missing', name),
          join(repoRoot, '.github/skills', name),
        );
      }
    });

    expect(messages.map((message) => message.split(':', 1)[0])).toEqual([
      'Symbolic link in .github/skills/alpha',
      'Symbolic link in .github/skills/beta',
      'Symbolic link in .github/skills/omega',
    ]);
  });

  it('still names a skill directory with no SKILL.md at all', () => {
    const messages = messagesAfter((repoRoot) => {
      mkdirSync(join(repoRoot, '.github/skills/empty'));
    });

    expect(messages).toEqual([
      expect.stringContaining('Missing SKILL.md in .github/skills/empty'),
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
