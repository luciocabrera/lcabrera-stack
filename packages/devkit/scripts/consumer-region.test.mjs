/*
 * The splitter behind the region a consumer owns, held to the shapes the
 * package manager writes, and the shipped workspace file held to carrying no
 * region of its own — if it did, the kit's entries would read as the consumer's.
 *
 * Usage: `vp run test` in this workspace; exits non-zero on a failing case.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vite-plus/test';

import {
  consumerRegionOf,
  joinConsumerRegion,
  splitConsumerRegion,
} from './consumer-region.mjs';

const WORKSPACE_ASSET = 'workspace/pnpm-workspace.yaml';

const LAYOUT = consumerRegionOf(WORKSPACE_ASSET);

const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)));

const shipped = readFileSync(
  join(packageRoot, 'assets', WORKSPACE_ASSET),
  'utf8',
);

const KIT = [
  'packages:',
  '  - apps/*',
  '',
  'minimumReleaseAgeExclude:',
  "  - '@biomejs/cli-*'",
  '  - lightningcss-linux-*',
  '',
  'catalogs:',
  '  build:',
  '    typescript: ^6.0.3',
  '',
  'catalogMode: prefer',
  '',
].join('\n');

const LAST_PATTERN = '  - lightningcss-linux-*';

const split = (content) => splitConsumerRegion({ content, layout: LAYOUT });

const region = ({ block = '', pins = [] } = {}) => ({
  block,
  pinned: 'minimumReleaseAgeExclude',
  pins,
});

const appendedPins = (pins) =>
  KIT.replace(LAST_PATTERN, () => [LAST_PATTERN, ...pins].join('\n'));

describe('consumerRegionOf', () => {
  test('gives the workspace file its default catalog and its release-age list, and no other asset a region', () => {
    expect(LAYOUT).toEqual({
      block: 'catalog',
      pinned: 'minimumReleaseAgeExclude',
    });
    expect(consumerRegionOf('root/COMMANDS.md')).toBeUndefined();
  });

  test('finds nothing of the consumer’s in the shipped workspace file', () => {
    expect(split(shipped)).toEqual({ kit: shipped, region: region() });
  });

  test('ships the release-age list the pins are taken from', () => {
    expect(shipped).toMatch(/^minimumReleaseAgeExclude:\n {2}- /m);
  });
});

describe('splitConsumerRegion — the default catalog', () => {
  test('takes off the block the package manager appends, and leaves the kit byte for byte', () => {
    const appended = `${KIT}\ncatalog:\n  is-number: ^7.0.0\n  is-odd: ^3.0.1\n`;

    expect(split(appended)).toEqual({
      kit: KIT,
      region: region({
        block: 'catalog:\n  is-number: ^7.0.0\n  is-odd: ^3.0.1',
      }),
    });
  });

  test('takes a block written between two kit keys, with the comment above it', () => {
    const between = KIT.replace(
      'catalogMode',
      '# ours\ncatalog:\n  zod: ^4.6.5\n\ncatalogMode',
    );

    expect(split(between)).toEqual({
      kit: KIT,
      region: region({ block: '# ours\ncatalog:\n  zod: ^4.6.5' }),
    });
  });

  test('takes a block written at the top of the file', () => {
    expect(split(`catalog:\n  zod: ^4.6.5\n\n${KIT}`)).toEqual({
      kit: KIT,
      region: region({ block: 'catalog:\n  zod: ^4.6.5' }),
    });
  });

  test('leaves an entry added to a named catalog in the kit, where it reads as an edit', () => {
    const named = KIT.replace(
      '    typescript: ^6.0.3',
      '    typescript: ^6.0.3\n    zod: ^4.6.5',
    );

    expect(split(named)).toEqual({ kit: named, region: region() });
  });

  test('does not read the named catalogs key as the default one', () => {
    expect(split(KIT).region).toEqual(region());
  });
});

describe('splitConsumerRegion — the release-age pins', () => {
  test('takes the exact-version entries an install appends, scoped and quoted or bare', () => {
    const pins = ["  - '@scope/kit@0.15.2'", '  - is-odd@3.0.1'];

    expect(split(appendedPins(pins))).toEqual({
      kit: KIT,
      region: region({ pins }),
    });
  });

  test('takes an entry the package manager rewrote to hold a second version', () => {
    const pins = ["  - '@scope/kit@0.26.0 || 0.27.0'"];

    expect(split(appendedPins(pins))).toEqual({
      kit: KIT,
      region: region({ pins }),
    });
  });

  test('takes a pin with a prerelease and build metadata, in double quotes', () => {
    const pins = ['  - "is-odd@3.0.1-rc.1+build.5 || 3.0.1"'];

    expect(split(appendedPins(pins)).region.pins).toEqual(pins);
  });

  test('takes a pin written between two shipped patterns', () => {
    const pin = "  - '@scope/kit@0.15.2'";
    const sorted = KIT.replace(LAST_PATTERN, () =>
      [pin, LAST_PATTERN].join('\n'),
    );

    expect(split(sorted)).toEqual({
      kit: KIT,
      region: region({ pins: [pin] }),
    });
  });

  test.each([
    ['a name pattern', "  - '@acme/*'"],
    ['a bare name', '  - is-odd'],
    ['a pattern with a version', "  - '@acme/tool-*@1.2.3'"],
    ['a range', '  - is-odd@^3.0.1'],
    ['a version with a leading v', '  - is-odd@v3.0.1'],
    ['a list with a range in it', "  - 'is-odd@3.0.1 || ^3.1.0'"],
    ['a trailing comment', '  - is-odd@3.0.1 # mine'],
    ['an unbalanced quote', "  - 'is-odd@3.0.1"],
    [
      'a closing quote that does not match the opening one',
      '  - \'is-odd@3.0.1"',
    ],
    ['a quote inside the value', "  - 'is-o'd@3.0.1'"],
    ['a scoped name with no version', "  - '@scope/kit'"],
    ['a version with no name', "  - '1.2.3'"],
    ['a name with a slash and no scope', '  - left/right@1.2.3'],
    ['a version list with an empty member', "  - 'is-odd@3.0.1 ||'"],
    ['an indented comment naming a version', '  # is-odd@3.0.1'],
  ])('leaves %s in the kit, where it reads as an edit', (_label, line) => {
    const added = appendedPins([line]);

    expect(split(added)).toEqual({ kit: added, region: region() });
  });

  test('leaves a shipped pattern that was removed or changed visible in the kit', () => {
    const pins = ["  - '@scope/kit@0.15.2'"];
    const removed = appendedPins(pins).replace("  - '@biomejs/cli-*'\n", '');
    const changed = appendedPins(pins).replace('cli-*', 'cli-linux-*');

    expect(split(removed).kit).not.toBe(KIT);
    expect(split(changed).kit).not.toBe(KIT);
    expect(split(removed).region.pins).toEqual(pins);
  });

  test.each([
    ['a one-letter name', '  - a@1.0.0'],
    [
      'a bare name that starts with the letter its version ends in',
      '  - c@1.0.0-rc',
    ],
    ['spaces around the version separator', "  - 'is-odd@3.0.1   ||  3.0.2'"],
  ])('takes %s', (_label, line) => {
    expect(split(appendedPins([line]))).toEqual({
      kit: KIT,
      region: region({ pins: [line] }),
    });
  });

  test('finds no pins in a file with no release-age list', () => {
    const listless = 'packages:\n  - apps/*\n  - is-odd@3.0.1\n';

    expect(split(listless)).toEqual({ kit: listless, region: region() });
  });

  test('leaves a closing comment in the kit of a file with no default catalog', () => {
    const commented = `${KIT}# kept by the kit\n`;

    expect(split(commented)).toEqual({ kit: commented, region: region() });
  });

  test('takes no exact-version item from any other list', () => {
    const elsewhere = KIT.replace('  - apps/*', '  - apps/*\n  - is-odd@3.0.1');

    expect(split(elsewhere)).toEqual({ kit: elsewhere, region: region() });
  });
});

describe('joinConsumerRegion', () => {
  test('puts a region back so the next split recovers the kit unchanged', () => {
    const held = region({ block: 'catalog:\n  is-odd: ^3.0.1' });
    const joined = joinConsumerRegion({ kit: KIT, region: held });

    expect(joined).toBe(`${KIT}\ncatalog:\n  is-odd: ^3.0.1\n`);
    expect(split(joined)).toEqual({ kit: KIT, region: held });
  });

  test('puts the pins back after the last item of their list, and the catalog after the file', () => {
    const pins = ["  - '@scope/kit@0.15.2'", '  - is-odd@3.0.1 || 3.0.2'];
    const held = region({ block: 'catalog:\n  is-odd: ^3.0.1', pins });
    const joined = joinConsumerRegion({ kit: KIT, region: held });

    expect(joined).toBe(`${appendedPins(pins)}\ncatalog:\n  is-odd: ^3.0.1\n`);
    expect(split(joined)).toEqual({ kit: KIT, region: held });
  });

  test('writes the kit alone when the consumer holds no region', () => {
    expect(joinConsumerRegion({ kit: KIT })).toBe(KIT);
    expect(joinConsumerRegion({ kit: KIT, region: region() })).toBe(KIT);
  });

  test('drops the pins when the kit no longer carries their list', () => {
    const bare = KIT.replace(
      "minimumReleaseAgeExclude:\n  - '@biomejs/cli-*'\n  - lightningcss-linux-*\n\n",
      '',
    );
    const held = region({ pins: ["  - '@scope/kit@0.15.2'"] });

    expect(joinConsumerRegion({ kit: bare, region: held })).toBe(bare);
  });
});
