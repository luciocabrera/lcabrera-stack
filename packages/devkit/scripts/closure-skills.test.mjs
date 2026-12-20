import { describe, expect, test } from 'vite-plus/test';

import { proseText } from './closure-extract.mjs';
import {
  extractSkillReferences,
  skillNamesIn,
  toSkillEscapes,
} from './closure-skills.mjs';
import { analyseClosure } from './closure.mjs';

const named = (content) =>
  extractSkillReferences(content).map(({ skill }) => skill);

describe('extractSkillReferences', () => {
  test.each([
    ['a slash name after "run"', 'Run `/store-pattern <file> --all`.'],
    ['a slash name after "invoke"', 'First invoke `/store-pattern`.'],
    ['a slash name after "invoke as"', 'Invoke as /store-pattern.'],
    ['a slash name after "invoked as"', 'When invoked as `/store-pattern`:'],
    ['a slash name after "finish with"', 'Finish with `/store-pattern`.'],
    ['a slash name called a skill', 'See the `/store-pattern` skill.'],
    ['a bare slash name called a skill', 'See the /store-pattern skill.'],
    ['a name called a skill', 'Invoke the `store-pattern` skill first.'],
    ['a name called a skill in bold', 'Use the **`store-pattern`** skill.'],
    ['the word before the name', 'Read the skill `store-pattern`.'],
    ['a name whose word wraps', '> the `store-pattern`\n> skill first.'],
  ])('reads %s', (_, content) => {
    expect(named(content)).toEqual(['store-pattern']);
  });

  test('reads every name in a list of skills', () => {
    expect(named('The `epic`, `unslop`, and `react-19` skills.')).toEqual([
      'epic',
      'unslop',
      'react-19',
    ]);
  });

  test.each([
    ['and', '`epic` and `unslop` skills'],
    ['or', '`epic` or `unslop` skills'],
    ['a comma', '`epic`, `unslop` skills'],
    ['a comma and "or"', '`epic`, or `unslop` skills'],
    ['a wrapped line', '> `epic`,\n> and `unslop` skills'],
    ['"and", after the word', 'Read the skills `epic` and `unslop`.'],
    ['a comma, after the word', 'The skills `epic`, `unslop` apply.'],
    ['"or", after "run"', 'Run `/epic` or `/unslop`.'],
  ])('reads a list joined by %s', (_, content) => {
    expect(named(content)).toEqual(['epic', 'unslop']);
  });

  test('reads the word before a name that is not the last on the line', () => {
    expect(named('Read the skill `epic`, then set `ref`.')).toEqual(['epic']);
  });

  test('reads only the slash names in a list that is run', () => {
    expect(named('Run `/epic`, `build` and `/unslop`.')).toEqual([
      'epic',
      'unslop',
    ]);
  });

  test('reads a joining word that opens the file', () => {
    expect(named('and `epic` skills')).toEqual(['epic']);
  });

  test('ends a list and a call at a paragraph break', () => {
    expect(named('`ref`\n\nand `epic` skills')).toEqual(['epic']);
    expect(named('## Skills\n\n`ref` is a name.')).toEqual([]);
  });

  test.each([
    ['The route `/dashboard` loads users.'],
    ['Write scratch files to /tmp first.'],
    ['The config creates `/dashboard` and `/settings`.'],
    ['`GET /route` answers with JSON.'],
    ['The frontend proxies `/api` to another port.'],
    ['Use `/dashboard` as the base, and call `/users` from it.'],
    ['Go to /login, or see `/about`.'],
    ['Run the tests from /tmp.'],
    ['Run /usr/bin/env or `/opt/tool/run`, then /setup.sh.'],
  ])('reads no skill from the path in "%s"', (content) => {
    expect(named(content)).toEqual([]);
  });

  test('leaves a name beside a skill that is not called one', () => {
    expect(named('Set `ref` first. The `epic` skill runs `build`.')).toEqual([
      'epic',
    ]);
  });

  test.each([
    ['a fenced block', '```ts\n// renders at /contact\n```'],
    ['a longer path', 'See `/docs/agents` and /var/log.'],
    ['a closing tag', '<details>text</details>'],
    ['a template literal', '`/posts/${id}` and `/`'],
    ['a command about a path', 'Run `ls /srv`.'],
    ['a command beside the word', 'The `epic build` skill step.'],
    ['a file beside the word', 'Edit the skill `epic.ts`.'],
    ['a path beside the word', 'The `docs/epic` skill notes.'],
    ['a relative link', '[rules](../rules/routes-data.md)'],
  ])('reads nothing from %s', (_, content) => {
    expect(named(content)).toEqual([]);
  });

  test('gives the line of a bare name that follows inline code', () => {
    expect(
      extractSkillReferences('`some long code`\n`more`\nRun /epic.\n'),
    ).toEqual([{ line: 3, skill: 'epic' }]);
  });

  test('gives the line in the file, with fenced lines counted', () => {
    expect(
      extractSkillReferences('# T\n\n```sh\nls\n```\n\nRun `/epic`.\n'),
    ).toEqual([{ line: 7, skill: 'epic' }]);
  });
});

describe('skillNamesIn', () => {
  test('names the directory of every skill file, wherever it is placed', () => {
    expect(
      skillNamesIn([
        '.github/skills/epic/SKILL.md',
        'unslop/SKILL.md',
        '.github/skills/epic/references/a.md',
        'notes/SKILL.md.txt',
        'SKILL.md',
      ]),
    ).toEqual(['epic', 'unslop']);
  });
});

const file = { content: 'Run `/epic`, then run `/unslop`.', path: 'a.md' };

const analysed = (given) =>
  analyseClosure({ ...given, files: [file], rootDirectory: '' });

describe('toSkillEscapes', () => {
  test('reports the names outside the shipped set', () => {
    expect(
      toSkillEscapes({ allowedSkills: new Set(['unslop']), file }),
    ).toEqual([{ file: 'a.md', kind: 'skill', line: 1, reference: 'epic' }]);
  });

  test('judges nothing when no shipped set is given', () => {
    expect(toSkillEscapes({ file })).toEqual([]);
  });

  test('reaches the closure analysis only when skills are given', () => {
    expect(analysed({}).escapes).toEqual([]);
    expect(analysed({ allowedSkills: ['unslop'] }).escapes).toEqual([
      { file: 'a.md', kind: 'skill', line: 1, reference: 'epic' },
    ]);
  });
});

describe('proseText', () => {
  test('blanks the fenced lines and keeps the others', () => {
    expect(proseText('a\n```sh\nls\n```\nb')).toBe('a\n\n\n\nb');
  });
});
