/*
 * The skills a shipped markdown file sends its reader to, and which of them the
 * receiving repository will not have.
 *
 * Apart from the link check because a skill is named, not linked: the reader
 * looks the name up in a skills directory, so a name nothing ships leaves no
 * dangling path to find. Pure: the caller says which skills are shipped.
 *
 * A skill also answers for the files under it in one other way: its `SKILL.md`
 * may declare, under `app-files:`, the paths its framework places in the
 * receiving application. Those paths are matched exactly, so a misspelt one is
 * still judged by the link check (ADR-161).
 */

import { directoryOf } from './closure-classify.mjs';
import { proseText } from './closure-extract.mjs';
import { declaredAppFiles } from './frontmatter.mjs';

export const SKILL_FILE = 'SKILL.md';

const CODE_OR_SLASH_WORD =
  /`([^`\n]+)`|(?<=^|[\s"'(*])\/[a-z][a-z0-9-]*(?![\w/-]|\.\w)/g;

const SKILL_NAME = /^\/?[a-z][a-z0-9-]*$/;

const BEFORE_SKILL = /^skills?\b/;

const AFTER_SKILL = /\bskills?$/i;

const AFTER_INVOCATION = /\b(?:invoked?(?: as)?|run|finish with)$/i;

const LIST_JOINTS = new Set([',', ', and', ', or', 'and', 'or']);

const PARAGRAPH_BREAK = '\n\n';

const lineAt = ({ index, text }) => text.slice(0, index).split('\n').length;

const plainText = (text) =>
  text
    .replaceAll(PARAGRAPH_BREAK, ' . ')
    .replaceAll(/[\s>*_]+/g, ' ')
    .trim();

const firstWord = (text) => text.split(/\s/, 1)[0];

const nameIn = (words) => (words.startsWith('/') ? firstWord(words) : words);

const mentionsIn = (text) => {
  const matches = text.matchAll(CODE_OR_SLASH_WORD).toArray();
  const starts = [0, ...matches.map((match) => match.index + match[0].length)];
  return matches.map((match, position) => ({
    after: plainText(
      text.slice(starts[position + 1], matches[position + 1]?.index),
    ),
    before: plainText(text.slice(starts[position], match.index)),
    index: match.index,
    name: nameIn(match[1] ?? match[0]),
  }));
};

const listsIn = (mentions) => {
  const lists = [];
  for (const mention of mentions) {
    const list = lists.at(-1);
    if (list !== undefined && LIST_JOINTS.has(mention.before)) {
      list.push(mention);
    } else {
      lists.push([mention]);
    }
  }
  return lists;
};

const skillsInList = (list) => {
  const { before } = list[0];
  if (AFTER_SKILL.test(before) || BEFORE_SKILL.test(list.at(-1).after)) {
    return list;
  }
  return AFTER_INVOCATION.test(before)
    ? list.filter(({ name }) => name.startsWith('/'))
    : [];
};

/**
 * @param {string} content
 * @returns {{ line: number, skill: string }[]}
 */
export const extractSkillReferences = (content) => {
  const text = proseText(content);
  return listsIn(mentionsIn(text))
    .flatMap((list) => skillsInList(list))
    .filter(({ name }) => SKILL_NAME.test(name))
    .map(({ index, name }) => ({
      line: lineAt({ index, text }),
      skill: name.replace('/', ''),
    }));
};

/**
 * @param {Iterable<string>} paths
 * @returns {string[]} the name of every skill a set of files holds
 */
export const skillNamesIn = (paths) =>
  [...paths]
    .filter((path) => path.endsWith(`/${SKILL_FILE}`))
    .map((path) => path.split('/').at(-2));

const NO_APP_FILES = new Set();

const isInside = ({ directory, path }) =>
  directory === '' || path.startsWith(`${directory}/`);

/**
 * @param {{ content: string, path: string }[]} files
 * @returns {(path: string) => Set<string>} the application paths declared by
 * the skill a file belongs to
 */
export const appFilesOf = (files) => {
  const skills = files
    .filter(
      (file) =>
        file.path === SKILL_FILE || file.path.endsWith(`/${SKILL_FILE}`),
    )
    .map((file) => ({
      appFiles: new Set(declaredAppFiles(file.content)),
      directory: directoryOf(file.path),
    }))
    .toSorted((left, right) => right.directory.length - left.directory.length);
  return (path) =>
    skills.find(({ directory }) => isInside({ directory, path }))?.appFiles ??
    NO_APP_FILES;
};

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
