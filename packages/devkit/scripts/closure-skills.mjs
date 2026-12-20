/*
 * The skills a shipped markdown file sends its reader to, and which of them the
 * receiving repository will not have.
 *
 * Apart from the link check because a skill is named, not linked: the reader
 * looks the name up in a skills directory, so a name nothing ships leaves no
 * dangling path to find. Pure: the caller says which skills are shipped.
 */

import { proseText, withoutProseEdges } from './closure-extract.mjs';

export const SKILL_FILE = 'SKILL.md';

const SKILL_NAME = /^[a-z][a-z0-9-]*$/;

const INLINE_CODE = /`([^`\n]+)`/g;

const FOLLOWED_BY_SKILL = /^skills?\b/;

const PRECEDED_BY_SKILL = /\bskills?$/i;

const LIST_JOINTS = new Set([',', ', and', ', or', 'and', 'or']);

const lineAt = ({ index, text }) => text.slice(0, index).split('\n').length;

const plainText = (text) => text.replaceAll(/[\s>*_]+/g, ' ').trim();

const codeSpansIn = (text) =>
  text
    .matchAll(INLINE_CODE)
    .map((match) => ({
      end: match.index + match[0].length,
      index: match.index,
      text: match[1].trim(),
    }))
    .toArray();

const calledSkills = ({ spans, text }) => {
  const called = [];
  for (const [position, span] of spans.entries().toArray().toReversed()) {
    const next = spans[position + 1];
    const after = plainText(text.slice(span.end, next?.index));
    const before = plainText(text.slice(spans[position - 1]?.end, span.index));
    const isListed = LIST_JOINTS.has(after) && called.includes(next);
    if (
      SKILL_NAME.test(span.text) &&
      (isListed ||
        FOLLOWED_BY_SKILL.test(after) ||
        PRECEDED_BY_SKILL.test(before))
    ) {
      called.push(span);
    }
  }
  return called.map((span) => ({ index: span.index, name: span.text }));
};

const invokedName = (word) => {
  const name = word.slice(1);
  return word.startsWith('/') && SKILL_NAME.test(name) ? name : undefined;
};

const firstWord = (text) => text.split(/\s+/, 1)[0] ?? '';

const proseWords = ({ spans, text }) => {
  const outside = spans.reduce(
    (rest, span) =>
      `${rest.slice(0, span.index)}${' '.repeat(span.end - span.index)}${rest.slice(span.end)}`,
    text,
  );
  return outside
    .matchAll(/\S+/g)
    .filter((match) => !match[0].includes('</'))
    .map((match) => ({
      index: match.index,
      word: withoutProseEdges(match[0]),
    }))
    .toArray();
};

const routeRoots = (spans) =>
  new Set(
    spans
      .map((span) => firstWord(span.text).split('/'))
      .filter((segments) => segments[0] === '' && segments.length > 2)
      .map((segments) => segments[1]),
  );

const invokedSkills = ({ spans, text }) => {
  const routes = routeRoots(spans);
  return [
    ...spans.map((span) => ({ index: span.index, word: firstWord(span.text) })),
    ...proseWords({ spans, text }),
  ]
    .map(({ index, word }) => ({ index, name: invokedName(word) }))
    .filter(({ name }) => name !== undefined && !routes.has(name));
};

/**
 * @param {string} content
 * @returns {{ line: number, skill: string }[]}
 */
export const extractSkillReferences = (content) => {
  const text = proseText(content);
  const spans = codeSpansIn(text);
  return [...calledSkills({ spans, text }), ...invokedSkills({ spans, text })]
    .toSorted((left, right) => left.index - right.index)
    .map(({ index, name }) => ({ line: lineAt({ index, text }), skill: name }));
};

/**
 * @param {Iterable<string>} paths
 * @returns {string[]} the name of every skill a set of files holds
 */
export const skillNamesIn = (paths) =>
  [...paths]
    .map((path) => path.split('/'))
    .filter((segments) => segments.length > 1 && segments.at(-1) === SKILL_FILE)
    .map((segments) => segments.at(-2));

/**
 * @param {{ allowedSkills?: Set<string>,
 *   file: { content: string, path: string } }} args
 */
export const toSkillEscapes = ({ allowedSkills, file }) =>
  allowedSkills === undefined
    ? []
    : extractSkillReferences(file.content)
        .filter(({ skill }) => !allowedSkills.has(skill))
        .map(({ line, skill }) => ({
          file: file.path,
          kind: 'skill',
          line,
          reference: skill,
        }));
