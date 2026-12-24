import type { CompiledStyles, StyleXArray } from '@stylexjs/stylex';

import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';
import { readStylexRules } from '#ui/utils/tests/readStylexRules.util';

import { spacing, typography, zIndex } from './base.stylex';
import { colors } from './colors.stylex';
import { stickyHeaderStyles, stickyHeaderVars } from './stickyHeader.stylex';

const SOURCES = import.meta.glob<string>(
  ['./base.stylex.ts', './colors.stylex.ts', './stickyHeader.stylex.ts'],
  { eager: true, import: 'default', query: '?raw' },
);

const SCROLL_DRIVEN =
  '@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))';
const MOTION_ALLOWED = '@media (prefers-reduced-motion: no-preference)';
const PHONE = '@media (max-width: 767px)';
const SIZE_CONDITION = `${SCROLL_DRIVEN} ${MOTION_ALLOWED}`;

const COMPACT_BACKGROUND = `color-mix(in srgb,${colors.backgroundPrimary} 86%,transparent)`;
const COMPACT_CONTROL = `calc(${spacing.xl} + ${spacing.xs})`;
const COMPACT_SHADOW = `0 1px 0 ${colors.borderSecondary},0 12px 24px -20px ${colors.overlay}`;

const recipeCode = await compileStylexCode({
  path: 'design-system/tokens/stickyHeader.stylex.ts',
  source: SOURCES['./stickyHeader.stylex.ts'] ?? '',
});
const baseCode = await compileStylexCode({
  path: 'design-system/tokens/base.stylex.ts',
  source: SOURCES['./base.stylex.ts'] ?? '',
});
const colorsCode = await compileStylexCode({
  path: 'design-system/tokens/colors.stylex.ts',
  source: SOURCES['./colors.stylex.ts'] ?? '',
});
const appCode = await compileStylexCode({
  path: 'design-system/tokens/stickyHeader.app.stylex.ts',
  source: [
    "import * as stylex from '@stylexjs/stylex';",
    "import { stickyHeaderVars } from '#ui/design-system/tokens/stickyHeader.stylex';",
    'export const app = stylex.create({',
    '  fold: {',
    '    [stickyHeaderVars.fold]: {',
    "      default: 'none',",
    "      '@media (max-width: 860px)': stickyHeaderVars.foldAnimation,",
    '    },',
    '  },',
    '});',
  ].join('\n'),
});
const rules = readStylexRules(recipeCode);

type ReadArgs = {
  readonly condition?: string;
  readonly property: string;
  readonly pseudo?: string;
  readonly style: StyleXArray<CompiledStyles>;
};

const read = ({ condition, property, pseudo, style }: ReadArgs) =>
  readStylexDeclaration({
    className: stylex.props(style).className,
    condition,
    property,
    pseudo,
    rules,
  });

const readKeyframes = (name = '') => {
  const start = recipeCode.indexOf(`@keyframes ${name}{`);

  return start === -1
    ? undefined
    : recipeCode.slice(start, recipeCode.indexOf('"', start));
};

const readTokenNumber = (token: string) => {
  const name = token.slice('var('.length, -1);
  const start = baseCode.indexOf(`${name}:`) + name.length + 1;

  return Number(baseCode.slice(start, baseCode.indexOf(';', start)));
};

const readTokenValues = (token: string) => {
  const name = token.slice('var('.length, -1);

  return colorsCode
    .split(`${name}:`)
    .slice(1)
    .map((rest) => rest.slice(0, rest.search(/[;}]/u)).trim());
};

type ReadRecipeVarArgs = {
  readonly condition?: string;
  readonly token: string;
};

const VAR_RULES = recipeCode
  .split('"')
  .filter((text) => text.includes(':root, .'))
  .map((text) => {
    const [prefix = '', rule = ''] = text.split(':root, .', 2);

    return {
      body: rule.slice(rule.indexOf('{') + 1, rule.indexOf('}')),
      condition: prefix.slice(0, -1),
    };
  });

const readRecipeVar = ({ condition = '', token }: ReadRecipeVarArgs) => {
  const name = token.slice('var('.length, -1);
  const declaration = VAR_RULES.filter((rule) => rule.condition === condition)
    .flatMap((rule) => rule.body.split(';'))
    .find((entry) => entry.startsWith(`${name}:`));

  return declaration?.slice(name.length + 1);
};

const TIMED_HOOKS = [
  { hook: 'band', style: stickyHeaderStyles.band },
  { hook: 'control', style: stickyHeaderStyles.control },
  { hook: 'foldOnCompact', style: stickyHeaderStyles.foldOnCompact },
  { hook: 'row', style: stickyHeaderStyles.row },
  { hook: 'timeline', style: stickyHeaderStyles.timeline },
  { hook: 'title', style: stickyHeaderStyles.title },
] as const;

const SIZE_HOOKS = [
  { hook: 'control', style: stickyHeaderStyles.control },
  { hook: 'row', style: stickyHeaderStyles.row },
  { hook: 'title', style: stickyHeaderStyles.title },
] as const;

const ROOT_HOOKS = [
  {
    hook: 'root',
    padding: `calc(${spacing.xxxl} + ${spacing.md})`,
    style: stickyHeaderStyles.root,
    token: stickyHeaderVars.rootPadding,
  },
  {
    hook: 'rootWithSecondaryRow',
    padding: `calc(${spacing.xxxl} + ${spacing.xxl} + ${spacing.md})`,
    style: stickyHeaderStyles.rootWithSecondaryRow,
    token: stickyHeaderVars.rootPaddingWithSecondaryRow,
  },
] as const;

const FOCUSABLE_HOOKS = [
  { hook: 'bandFocusable', style: stickyHeaderStyles.bandFocusable },
  { hook: 'control', style: stickyHeaderStyles.control },
  { hook: 'title', style: stickyHeaderStyles.title },
] as const;

const BAND_SCROLL_MARGIN = `calc(-1 * max(${stickyHeaderVars.rootPadding},${stickyHeaderVars.rootPaddingWithSecondaryRow}))`;

describe('stickyHeaderStyles', () => {
  it('sticks the band to the top, below the skip link', () => {
    const band = stickyHeaderStyles.band;
    const skipLink = stickyHeaderStyles.skipLink;

    expect(read({ property: 'position', style: band })).toBe('sticky');
    expect(read({ property: 'top', style: band })).toBe('0');
    expect(read({ property: 'z-index', style: band })).toBe(zIndex.sticky);
    expect(read({ property: 'position', style: skipLink })).toBe('fixed');
    expect(read({ property: 'z-index', style: skipLink })).toBe(zIndex.tooltip);
    expect(readTokenNumber(zIndex.sticky)).toBeLessThan(
      readTokenNumber(zIndex.tooltip),
    );
  });

  it('gives the band its compact colours where nothing animates', () => {
    const band = stickyHeaderStyles.band;

    expect(read({ property: 'background-color', style: band })).toBe(
      COMPACT_BACKGROUND,
    );
    expect(read({ property: 'box-shadow', style: band })).toBe(COMPACT_SHADOW);
    expect(read({ property: 'animation-name', style: band })).toBe('none');
  });

  it('casts the band shadow in black under every theme, varying only its alpha', () => {
    const shadow = read({
      property: 'box-shadow',
      style: stickyHeaderStyles.band,
    });
    const shadowColour = shadow?.slice(shadow.lastIndexOf('var('));
    const values = readTokenValues(shadowColour ?? '');

    expect(values.length).toBeGreaterThanOrEqual(2);
    expect(
      values.filter((value) => !/^oklch\(0% 0 0 \/ [\d.]+\)$/u.test(value)),
    ).toStrictEqual([]);
  });

  it('moves the band from its opaque background to its compact colours wherever scroll-driven animation is supported', () => {
    const band = stickyHeaderStyles.band;
    const name = read({
      condition: SCROLL_DRIVEN,
      property: 'animation-name',
      style: band,
    });

    expect(readKeyframes(name)).toBe(
      `@keyframes ${name}{from{background-color:${colors.backgroundPrimary};box-shadow:none;}to{background-color:${COMPACT_BACKGROUND};box-shadow:${COMPACT_SHADOW};}}`,
    );
    expect(
      read({
        condition: SIZE_CONDITION,
        property: 'animation-name',
        style: band,
      }),
    ).toBeUndefined();
  });

  it.each(TIMED_HOOKS)(
    'drives $hook over the first 120px of the root scroller',
    ({ style }) => {
      expect(read({ property: 'animation-timeline', style })).toBe(
        'scroll(root)',
      );
      expect(read({ property: 'animation-range', style })).toBe('0 120px');
      expect(
        read({
          condition: SCROLL_DRIVEN,
          property: 'animation-duration',
          style,
        }),
      ).toBe('auto');
      expect(
        read({
          condition: SCROLL_DRIVEN,
          property: 'animation-fill-mode',
          style,
        }),
      ).toBe('both');
      expect(read({ property: 'animation-timing-function', style })).toBe(
        'linear',
      );
    },
  );

  it.each(TIMED_HOOKS)(
    'leaves the duration and fill mode of $hook unset where scroll-driven animation is not supported, so an animation it carries shows its start state',
    ({ style }) => {
      expect(read({ property: 'animation-duration', style })).toBeUndefined();
      expect(read({ property: 'animation-fill-mode', style })).toBeUndefined();
    },
  );

  it.each(SIZE_HOOKS)(
    'changes the size of $hook only when motion is allowed',
    ({ style }) => {
      expect(read({ property: 'animation-name', style })).toBe('none');
      expect(
        read({ condition: SCROLL_DRIVEN, property: 'animation-name', style }),
      ).toBe('none');
      expect(
        readKeyframes(
          read({
            condition: SIZE_CONDITION,
            property: 'animation-name',
            style,
          }),
        ),
      ).toBeDefined();
    },
  );

  it('compacts the row from the full to the compact height', () => {
    const row = stickyHeaderStyles.row;
    const name = read({
      condition: SIZE_CONDITION,
      property: 'animation-name',
      style: row,
    });

    expect(read({ property: 'min-height', style: row })).toBe(spacing.xxxl);
    expect(read({ property: 'box-sizing', style: row })).toBe('border-box');
    expect(readKeyframes(name)).toBe(
      `@keyframes ${name}{to{min-height:${spacing.xxl};}}`,
    );
  });

  it('compacts the title to the large font size, from a smaller one on a phone', () => {
    const title = stickyHeaderStyles.title;
    const name = read({
      condition: SIZE_CONDITION,
      property: 'animation-name',
      style: title,
    });

    expect(read({ property: 'font-size', style: title })).toBe(
      typography.fontSize2xl,
    );
    expect(
      read({ condition: PHONE, property: 'font-size', style: title }),
    ).toBe(typography.fontSizeXl);
    expect(readKeyframes(name)).toBe(
      `@keyframes ${name}{to{font-size:${typography.fontSizeLg};}}`,
    );
  });

  it('compacts a control to the medium control height, which fits the compact row', () => {
    const name = read({
      condition: SIZE_CONDITION,
      property: 'animation-name',
      style: stickyHeaderStyles.control,
    });

    expect(readKeyframes(name)).toBe(
      `@keyframes ${name}{to{height:${COMPACT_CONTROL};min-height:${COMPACT_CONTROL};}}`,
    );
  });

  it('folds the secondary row through stickyHeaderVars.fold, and only when motion is allowed', () => {
    const fold = stickyHeaderStyles.foldOnCompact;

    expect(read({ property: 'animation-name', style: fold })).toBe('none');
    expect(
      read({
        condition: SCROLL_DRIVEN,
        property: 'animation-name',
        style: fold,
      }),
    ).toBe('none');
    expect(
      read({
        condition: SIZE_CONDITION,
        property: 'animation-name',
        style: fold,
      }),
    ).toBe(stickyHeaderVars.fold);
    expect(read({ property: 'height', style: fold })).toBe(
      stickyHeaderVars.secondaryRowHeight,
    );
    expect(read({ property: 'overflow', style: fold })).toBe('clip');
  });

  it('points stickyHeaderVars.fold at the fold animation on a phone only', () => {
    const name = readRecipeVar({ token: stickyHeaderVars.foldAnimation });

    expect(readRecipeVar({ token: stickyHeaderVars.fold })).toBe('none');
    expect(
      readRecipeVar({ condition: PHONE, token: stickyHeaderVars.fold }),
    ).toBe(name);
    expect(readRecipeVar({ token: stickyHeaderVars.secondaryRowHeight })).toBe(
      spacing.xxl,
    );
    expect(readKeyframes(name)).toBe(
      `@keyframes ${name}{50%{visibility:hidden;}to{padding-block:0;opacity:0;visibility:hidden;height:0;min-height:0;}}`,
    );
  });

  it('hides the folding row from halfway, so its links stop taking focus while it is still half visible', () => {
    const name = readRecipeVar({ token: stickyHeaderVars.foldAnimation });
    const keyframes = readKeyframes(name) ?? '';

    expect(keyframes).toContain('{50%{visibility:hidden;}');
    expect(keyframes.indexOf('50%{')).toBeLessThan(keyframes.indexOf('to{'));
  });

  it('lets an application fold the secondary row under its own breakpoint', () => {
    const name = stickyHeaderVars.fold.slice('var('.length, -1);
    const query = '@media (max-width: 860px){';
    const block = appCode.slice(appCode.indexOf(query) + query.length);

    expect(appCode).toContain(query);
    expect(block.slice(block.indexOf('{') + 1, block.indexOf('}'))).toBe(
      `${name}:${stickyHeaderVars.foldAnimation}`,
    );
  });

  it('turns scroll anchoring off on the band parent', () => {
    expect(
      read({
        property: 'overflow-anchor',
        style: stickyHeaderStyles.container,
      }),
    ).toBe('none');
  });

  it.each(ROOT_HOOKS)(
    'pads $hook past the full band and leaves its pseudo-elements alone',
    ({ padding, style, token }) => {
      expect(read({ property: 'scroll-padding-block-start', style })).toBe(
        token,
      );
      expect(readRecipeVar({ token })).toBe(padding);
      expect(
        rules.filter(
          (rule) =>
            stylex
              .props(style)
              .className?.split(' ')
              .includes(rule.className) && rule.pseudo !== '',
        ),
      ).toStrictEqual([]);
      expect(read({ property: 'animation-timeline', style })).toBeUndefined();
    },
  );

  it.each(FOCUSABLE_HOOKS)(
    'pulls $hook back by the larger root padding, so focusing it in the band does not scroll the page',
    ({ style }) => {
      expect(read({ property: 'scroll-margin-top', style })).toBe(
        BAND_SCROLL_MARGIN,
      );
    },
  );

  it('carries nothing on bandFocusable but the scroll margin', () => {
    const classNames =
      stylex.props(stickyHeaderStyles.bandFocusable).className?.split(' ') ??
      [];

    expect(
      rules
        .filter((rule) => classNames.includes(rule.className))
        .map((rule) => rule.property),
    ).toStrictEqual(['scroll-margin-top']);
  });
});
