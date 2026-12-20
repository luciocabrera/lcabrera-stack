/*
 * Reading the declarations a shipped file makes about what it needs: the config
 * keys it cannot run without (`requires:`), the peer package versions it
 * cannot run against (`peer:`), and the files its framework places in the
 * receiving application (`app-files:`).
 *
 * Why: `sync` only refuses to write a file whose `{{commands.*}}` placeholders
 * cannot be substituted, and a skill can depend on a consumer's config without
 * ever emitting a placeholder for it — prose that says "your repository's agent
 * document" reads the key without interpolating it. That dependency is invisible
 * to the placeholder gate, so the file lands in a consumer who cannot satisfy it
 * and fails at the moment an agent follows it. `requires:` makes the dependency
 * something a machine can check, here and in `closure`. `peer:` makes the other
 * half checkable — the gate runtime a skill's prose shells out to, which a
 * consumer can upgrade or never install (ADR-081).
 *
 * Deliberately not a YAML parser. One key is read out of a block that is
 * otherwise none of this package's business, and a parser would buy a dependency
 * and a large surface for a single list. The narrow form is the same bargain
 * `placeholders.mjs` makes — narrow in what it reads, not in how the list may be
 * spelled, since a spelling this cannot see is a gate that stops firing quietly.
 * So every shape a person writes a short list in is read: a flow array, on the
 * key's own line or opening on the next; a block sequence; and a lone scalar,
 * quoted or not. Comments and blank lines are dropped wherever YAML allows them,
 * which includes between the key and its items.
 *
 * Those spellings are the whole of what it reads. Anything else — a block
 * scalar, an anchor, a key quoted or held off its colon — reads as no
 * declaration rather than as an empty one, and that complement is open: YAML
 * admits more spellings than can be listed here, so what keeps the gate sound
 * is not naming them but that none is reachable by the edit it guards against,
 * someone restyling a declaration into another ordinary spelling. Widen it only
 * for a shape a person would write in frontmatter, and pin the widening in
 * `frontmatter.test.mjs`.
 *
 * Only `config.`-prefixed entries are claims on the consumer's configuration.
 * `requires:` already means other things in frontmatter written for humans — a
 * shipped reference file names a library version range with it — and reading
 * those as config keys would refuse to write a file that needs nothing. `peer:`
 * carries no competing meaning in the frontmatter this repository ships, so
 * every entry under it is read; give it one and it needs the same filter.
 *
 * A peer is spelled `name@range`, one entry per package, rather than as a
 * `{name: range}` flow map. The entry form costs no second parser: it travels
 * through every spelling above unchanged, so the gate cannot be disabled by
 * restyling a one-package declaration into a list. A map would need its own
 * body reader and its own key/value split for the sake of one key, and would
 * still have to be quoted — `@` and `>` are both YAML indicators, so neither
 * spelling escapes quoting.
 */

const FENCE = '---';

const CONFIG_PREFIX = 'config.';

const REQUIREMENT_KEY = /^requires:[ \t]*/;

const PEER_KEY = /^peer:[ \t]*/;

const APP_FILES_KEY = /^app-files:[ \t]*/;

const ANY_VERSION = '*';

const SEQUENCE_ITEM = /^[ \t]*-([ \t].*)$/;

const ITEM_SPACING = /^[ \t]+/;

const QUOTES = /^['"]|['"]$/g;

const COMMENT = /(?:^|[ \t])#.*$/;

const frontmatterLines = (content) => {
  if (!content.startsWith(FENCE)) return [];
  const lines = content.replaceAll('\r\n', '\n').split('\n');
  if (lines[0] !== FENCE) return [];
  const end = lines.findIndex(
    (line, index) => index > 0 && line.trim() === FENCE,
  );
  return end === -1 ? [] : lines.slice(1, end);
};

const significantLines = (lines) =>
  lines
    .map((line) => line.replace(COMMENT, ''))
    .filter((line) => line.trim() !== '');

const opensFlowArray = (line = '') => line.trimStart().startsWith('[');

const flowArrayBody = (value) => {
  const open = value.indexOf('[');
  const close = value.indexOf(']', open + 1);
  return close === -1 ? undefined : value.slice(open + 1, close);
};

const blockSequenceBody = (lines) => {
  const end = lines.findIndex((line) => !SEQUENCE_ITEM.test(line));
  const items = (end === -1 ? lines : lines.slice(0, end)).map(
    (line) => SEQUENCE_ITEM.exec(line)?.[1].replace(ITEM_SPACING, '') ?? '',
  );
  return items.length === 0 ? undefined : items.join(',');
};

const declaredEntries = (inline, following) => {
  if (inline !== '') {
    return opensFlowArray(inline)
      ? flowArrayBody([inline, ...following].join('\n'))
      : inline;
  }
  return opensFlowArray(following[0])
    ? flowArrayBody(following.join('\n'))
    : blockSequenceBody(following);
};

const declarationFor = ({ content, key }) => {
  const lines = frontmatterLines(content);
  const index = lines.findIndex((line) => key.test(line));
  if (index === -1) return;
  const [declared = '', ...following] = significantLines(lines.slice(index));
  const entries = declaredEntries(declared.replace(key, '').trim(), following);
  return entries === undefined ? undefined : { entries, line: index + 2 };
};

const entriesOf = (declaration) =>
  declaration === undefined
    ? []
    : declaration.entries
        .split(',')
        .map((entry) => entry.trim().replaceAll(QUOTES, ''))
        .filter((entry) => entry !== '');

export const requiredConfigKeys = (content) => [
  ...new Set(
    entriesOf(declarationFor({ content, key: REQUIREMENT_KEY }))
      .filter((entry) => entry.startsWith(CONFIG_PREFIX))
      .map((entry) => entry.slice(CONFIG_PREFIX.length))
      .filter((key) => key !== ''),
  ),
];

const peerFromEntry = (entry) => {
  const separator = entry.lastIndexOf('@');
  if (separator <= 0) return { name: entry, range: ANY_VERSION };
  const range = entry.slice(separator + 1).trim();
  return {
    name: entry.slice(0, separator).trim(),
    range: range === '' ? ANY_VERSION : range,
  };
};

export const requiredPeers = (content) => {
  const byName = new Map();
  const declared = entriesOf(declarationFor({ content, key: PEER_KEY }));
  for (const entry of declared) {
    const peer = peerFromEntry(entry);
    if (peer.name !== '' && !byName.has(peer.name)) byName.set(peer.name, peer);
  }
  return byName.values().toArray();
};

/**
 * @param {string} content
 * @returns {string[]} the application paths the file declares, exactly as
 * written
 */
export const declaredAppFiles = (content) => [
  ...new Set(entriesOf(declarationFor({ content, key: APP_FILES_KEY }))),
];

export const requiresDeclarationLine = (content) =>
  declarationFor({ content, key: REQUIREMENT_KEY })?.line;
