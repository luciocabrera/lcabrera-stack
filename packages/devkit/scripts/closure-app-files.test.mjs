/*
 * A skill that teaches a framework names the files that framework places in the
 * receiving application. They exist there and can never be in the shipped
 * tree, so the closure must not report the ones the skill declares under
 * `app-files:`, and must still report every other path, a misspelt one
 * included.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, test } from 'vite-plus/test';

import {
  appendTo,
  packageCopies,
  shippedClosure,
} from './closure-plant-fixtures.mjs';
import { appFilesOf } from './closure-skills.mjs';
import { analyseClosure } from './closure.mjs';
import { declaredAppFiles } from './frontmatter.mjs';

const FRAMEWORK_SKILL = join('assets', 'skills', 'react-router-framework-mode');

const CONVENTIONAL_FILES = [
  'app/entry.client.tsx',
  'app/entry.server.tsx',
  'app/root.tsx',
  'app/routes.ts',
];

const SKILL_PATH = '.claude/skills/router/SKILL.md';

const skillFile = (frontmatter) => ({
  content: `---\nname: router\n${frontmatter}---\n\nEdit \`app/routes.ts\`.\n`,
  path: SKILL_PATH,
});

const referenceFile = {
  content: 'Wrap it in `app/root.tsx`, beside `app/server.ts`.\n',
  path: '.claude/skills/router/references/routing.md',
};

const escapedPaths = (files, onDisk = CONVENTIONAL_FILES) =>
  analyseClosure({
    exists: (path) => [...onDisk, 'app/server.ts'].includes(path),
    files,
    rootDirectory: '',
    shipped: new Set(files.map((file) => file.path)),
  })
    .escapes.filter((finding) => finding.kind === 'link')
    .map((finding) => finding.reference)
    .toSorted((left, right) => left.localeCompare(right));

describe('declaredAppFiles', () => {
  test.each([
    ['a flow array', 'app-files: [app/root.tsx, "app/routes.ts"]\n'],
    ['a block sequence', 'app-files:\n  - app/root.tsx\n  - app/routes.ts\n'],
  ])('reads %s', (_, frontmatter) => {
    expect(declaredAppFiles(`---\n${frontmatter}---\n`)).toEqual([
      'app/root.tsx',
      'app/routes.ts',
    ]);
  });

  test('reads a flow array written with no space after the key', () => {
    expect(declaredAppFiles('---\napp-files:[app/root.tsx]\n---\n')).toEqual([
      'app/root.tsx',
    ]);
  });

  test.each([
    ['a longer key ending in the name', 'x-app-files: [app/root.tsx]\n'],
    [
      'the name inside another value',
      'summary: lists app-files: [app/root.tsx]\n',
    ],
  ])('reads nothing from %s', (_, frontmatter) => {
    expect(declaredAppFiles(`---\n${frontmatter}---\n`)).toEqual([]);
  });

  test('reads nothing from a file that declares nothing', () => {
    expect(declaredAppFiles('---\nname: router\n---\n')).toEqual([]);
  });
});

describe('appFilesOf', () => {
  test('gives every file under a skill the paths its SKILL.md declares', () => {
    const appFilesFor = appFilesOf([
      skillFile('app-files: [app/root.tsx]\n'),
      referenceFile,
    ]);

    expect([...appFilesFor(referenceFile.path)]).toEqual(['app/root.tsx']);
    expect([...appFilesFor('.claude/rules/routes.md')]).toEqual([]);
    expect([...appFilesFor('.claude/skills/router-two/SKILL.md')]).toEqual([]);
  });
});

describe('appFilesOf on a single skill directory', () => {
  test('gives every file the declaration of the SKILL.md beside them', () => {
    const appFilesFor = appFilesOf([
      { content: '---\napp-files: [app/root.tsx]\n---\n', path: 'SKILL.md' },
      { content: '', path: 'references/routing.md' },
    ]);

    expect([...appFilesFor('SKILL.md')]).toEqual(['app/root.tsx']);
    expect([...appFilesFor('references/routing.md')]).toEqual(['app/root.tsx']);
  });
});

describe('analyseClosure on a framework skill', () => {
  test('reports a conventional file the skill does not declare', () => {
    expect(escapedPaths([skillFile(''), referenceFile])).toEqual([
      'app/root.tsx',
      'app/routes.ts',
      'app/server.ts',
    ]);
  });

  test('passes the declared files and still reports any other path', () => {
    const declared = skillFile('app-files: [app/root.tsx, app/routes.ts]\n');

    expect(escapedPaths([declared, referenceFile])).toEqual(['app/server.ts']);
  });

  test('reports a misspelling of a declared file', () => {
    const declared = skillFile('app-files: [app/root.tsx, app/routes.ts]\n');
    const misspelt = {
      content: 'Register it in `app/route.ts`.\n',
      path: referenceFile.path,
    };

    expect(
      escapedPaths(
        [declared, misspelt],
        [...CONVENTIONAL_FILES, 'app/route.ts'],
      ),
    ).toEqual(['app/route.ts']);
  });

  test('a declaration covers only the files of its own skill', () => {
    const declared = skillFile('app-files: [app/root.tsx]\n');
    const rule = {
      content: 'Read `app/root.tsx` first.\n',
      path: '.claude/rules/routes.md',
    };

    expect(escapedPaths([declared, rule])).toEqual([
      'app/root.tsx',
      'app/routes.ts',
    ]);
  });
});

const copies = packageCopies('devkit-closure-app-files-');

afterEach(() => copies.drain());

const applicationWithPackage = (files) => {
  const root = copies.make();
  mkdirSync(join(root, 'app'));
  for (const path of files) writeFileSync(join(root, path), '');
  return root;
};

describe('the shipped framework skill in an application that has its files', () => {
  test('reports none of the conventional files', () => {
    const { status, stderr, stdout } = shippedClosure(
      applicationWithPackage(CONVENTIONAL_FILES),
      'agent',
    );

    expect(`${stdout}${stderr}`).not.toContain('needs app/');
    expect(status).toBe(0);
  });

  test('still reports a planted path the framework does not place', () => {
    const root = applicationWithPackage([
      ...CONVENTIONAL_FILES,
      'app/server.ts',
    ]);
    appendTo(
      join(root, FRAMEWORK_SKILL, 'references', 'routing.md'),
      '\nStart the server in `app/server.ts`.\n',
    );
    const { status, stderr } = shippedClosure(root, 'agent');

    expect(status).toBe(1);
    expect(stderr).toMatch(
      /references\/routing\.md:\d+ {2}needs app\/server\.ts/,
    );
    expect(stderr).not.toContain('needs app/routes.ts');
  });
});
