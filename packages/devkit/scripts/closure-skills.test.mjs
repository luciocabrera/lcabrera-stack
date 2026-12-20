import { describe, expect, test } from 'vite-plus/test';

import {
  extractSkillReferences,
  skillNamesIn,
  toSkillEscapes,
} from './closure-skills.mjs';

const named = (content) =>
  extractSkillReferences(content).map(({ skill }) => skill);

describe('extractSkillReferences', () => {
  test.each([
    ['a slash name in inline code', 'Shared state: `/store-pattern`.'],
    ['a slash name with arguments', 'Run `/store-pattern <file> --all`.'],
    ['a bare slash name in prose', 'Invoke as /store-pattern.'],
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

  test('leaves a name beside a skill that is not called one', () => {
    expect(named('Set `ref` first. The `epic` skill runs `build`.')).toEqual([
      'epic',
    ]);
  });

  test.each([
    ['a fenced block', '```ts\n// renders at /contact\n```'],
    ['a longer path', 'See `/docs/agents` and /var/log.'],
    ['a route the file nests under', '`/shop` and `/shop/cart` exist.'],
    ['a closing tag', '<details>text</details>'],
    ['a template literal', '`/posts/${id}` and `/`'],
    ['a command about a path', 'Run `ls /srv`.'],
    ['a relative link', '[rules](../rules/routes-data.md)'],
  ])('reads nothing from %s', (_, content) => {
    expect(named(content)).toEqual([]);
  });

  test('gives the line in the file, with fenced lines counted', () => {
    expect(
      extractSkillReferences('# T\n\n```sh\nls\n```\n\nUse `/epic`.\n'),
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
        'SKILL.md',
      ]),
    ).toEqual(['epic', 'unslop']);
  });
});

describe('toSkillEscapes', () => {
  const file = { content: 'Use `/epic`, then `/unslop`.', path: 'a.md' };

  test('reports the names outside the shipped set', () => {
    expect(
      toSkillEscapes({ allowedSkills: new Set(['unslop']), file }),
    ).toEqual([{ file: 'a.md', kind: 'skill', line: 1, reference: 'epic' }]);
  });

  test('judges nothing when no shipped set is given', () => {
    expect(toSkillEscapes({ file })).toEqual([]);
  });
});
