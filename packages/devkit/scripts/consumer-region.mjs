/*
 * The part of a materialised file its consumer owns, split off before the file
 * is hashed and put back after it is written.
 *
 * A region is one top-level YAML key the shipped file never carries, plus the
 * exact-version items of one list the shipped file holds only name patterns in.
 * Either way every line taken is the consumer's by construction, and the
 * recorded hash covers everything else. ADR-126 and ADR-168 are the decisions.
 */

import { parse } from 'semver';

const REGIONS = new Map([
  [
    'workspace/pnpm-workspace.yaml',
    { block: 'catalog', pinned: 'minimumReleaseAgeExclude' },
  ],
]);

/**
 * @param {string} assetPath
 * @returns {{ block: string, pinned: string } | undefined}
 */
export const consumerRegionOf = (assetPath) => REGIONS.get(assetPath);

const isBlank = (line) => line.trim() === '';

const isColumnComment = (line) => line.startsWith('#');

const isTopLevel = (line) => !isBlank(line) && !/^\s/.test(line);

const opensKey = (line, key) => {
  const bare = line.trimEnd();
  return bare === `${key}:` || bare.startsWith(`${key}: `);
};

const runStartingBefore = (lines, index, belongs) =>
  lines.slice(0, index).findLastIndex((line) => !belongs(line)) + 1;

const runEndingAfter = (lines, index, belongs) => {
  const offset = lines.slice(index).findIndex((line) => !belongs(line));
  return offset === -1 ? lines.length : index + offset;
};

const blockEnd = (lines, header) => {
  const next = runEndingAfter(
    lines,
    header + 1,
    (line) => !isTopLevel(line) && !isColumnComment(line),
  );
  const lastFilled = lines
    .slice(header, next)
    .findLastIndex((line) => !isBlank(line));
  return header + lastFilled + 1;
};

const keySpan = (lines, key) => {
  const header = lines.findIndex((line) => opensKey(line, key));
  return header === -1 ? undefined : { end: blockEnd(lines, header), header };
};

const splitBlock = ({ content, key }) => {
  const lines = content.split('\n');
  const span = keySpan(lines, key);
  if (span === undefined) return { block: '', kit: content };

  const start = runStartingBefore(lines, span.header, isColumnComment);
  const before = runStartingBefore(lines, start, isBlank);
  const after =
    before === 0 ? runEndingAfter(lines, span.end, isBlank) : span.end;

  return {
    block: lines.slice(start, span.end).join('\n'),
    kit: [...lines.slice(0, before), ...lines.slice(after)].join('\n'),
  };
};

const PACKAGE_NAME = /^(?:@[\w.~-]+\/)?[\w.~-]+$/;

const QUOTES = new Set(['"', "'"]);

const unquoted = (value) =>
  QUOTES.has(value[0]) && value.at(-1) === value[0]
    ? value.slice(1, -1)
    : value;

const canonical = ({ build, version }) =>
  build.length === 0 ? version : `${version}+${build.join('.')}`;

const isExactVersion = (version) => {
  const parsed = parse(version);
  return parsed !== null && canonical(parsed) === version;
};

const isPinnedValue = (value) => {
  const at = value.lastIndexOf('@');
  if (at === -1 || !PACKAGE_NAME.test(value.slice(0, at))) return false;
  return value
    .slice(at + 1)
    .split('||')
    .every((version) => isExactVersion(version.trim()));
};

const isPinnedItem = (line) => {
  const item = line.trim();
  return item.startsWith('- ') && isPinnedValue(unquoted(item.slice(2)));
};

const splitPinned = ({ content, key }) => {
  const lines = content.split('\n');
  const span = keySpan(lines, key);
  if (span === undefined) return { kit: content, pins: [] };

  const body = lines.slice(span.header + 1, span.end);
  return {
    kit: [
      ...lines.slice(0, span.header + 1),
      ...body.filter((line) => !isPinnedItem(line)),
      ...lines.slice(span.end),
    ].join('\n'),
    pins: body.filter((line) => isPinnedItem(line)),
  };
};

/**
 * @param {{ content: string, layout: { block: string, pinned: string } }} args
 * @returns {{ kit: string,
 *   region: { block: string, pinned: string, pins: string[] } }}
 */
export const splitConsumerRegion = ({ content, layout }) => {
  const { block, kit: rest } = splitBlock({ content, key: layout.block });
  const { kit, pins } = splitPinned({ content: rest, key: layout.pinned });
  return { kit, region: { block, pinned: layout.pinned, pins } };
};

const withPins = ({ key, kit, pins }) => {
  const lines = kit.split('\n');
  const span = keySpan(lines, key);
  if (span === undefined) return kit;
  return [...lines.slice(0, span.end), ...pins, ...lines.slice(span.end)].join(
    '\n',
  );
};

const withBlock = ({ block, kit }) => {
  if (block === '') return kit;
  const terminated = kit.endsWith('\n') ? kit : `${kit}\n`;
  return `${terminated}\n${block}\n`;
};

/**
 * @param {{ kit: string,
 *   region?: { block: string, pinned: string, pins: readonly string[] } }} args
 * @returns {string}
 */
export const joinConsumerRegion = ({ kit, region }) =>
  region === undefined
    ? kit
    : withBlock({
        block: region.block,
        kit: withPins({ key: region.pinned, kit, pins: region.pins }),
      });
