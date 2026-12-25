// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { ScrollProgressFollows } from '#ui/components/ScrollProgress';

import {
  ScrollProgress,
  scrollProgressStyles,
} from '#ui/components/ScrollProgress';
import { zIndex } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { scrollProgressVars } from '#ui/design-system/tokens/scrollProgress.stylex';
import { stickyHeaderStyles } from '#ui/design-system/tokens/stickyHeader.stylex';
import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';
import { readStylexRules } from '#ui/utils/tests/readStylexRules.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

type ReadArgs = {
  readonly className: string | undefined;
  readonly condition?: string;
  readonly property: string;
  readonly pseudo?: string;
};

const LINE_PATH = 'components/ScrollProgress/ScrollProgress.stylex.ts';
const RECIPE_PATH = 'design-system/tokens/stickyHeader.stylex.ts';
const VARS_PATH = 'design-system/tokens/scrollProgress.stylex.ts';

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/ScrollProgress/ScrollProgress.stylex.ts',
    '/src/design-system/tokens/scrollProgress.stylex.ts',
    '/src/design-system/tokens/stickyHeader.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const compile = (path: string) =>
  compileStylexCode({ path, source: SOURCES[`/src/${path}`] ?? '' });

const [lineCode = '', recipeCode = '', varsCode = ''] = await Promise.all(
  [LINE_PATH, RECIPE_PATH, VARS_PATH].map((path) => compile(path)),
);

const SCROLL_DRIVEN =
  '@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))';
const MOTION_ALLOWED = '@media (prefers-reduced-motion: no-preference)';
const SHOWN = `${MOTION_ALLOWED} ${SCROLL_DRIVEN}`;
const TIMELINE = '--lcabrera-ui-scroll-progress';

const CONSTANTS = recipeCode
  .matchAll(/constKey: "([\w-]+)",\s+constVal: "([^"]+)"/gu)
  .map(([, key = '', value = '']) => ({ key, value }))
  .toArray();

const resolvedLineCode = CONSTANTS.reduce(
  (code, { key, value }) => code.replaceAll(`var(--${key})`, () => value),
  lineCode,
);

const rules = [
  ...readStylexRules(resolvedLineCode),
  ...readStylexRules(recipeCode),
];

const overrides = stylex.create({
  thick: {
    backgroundColor: 'rgb(1, 2, 3)',
    height: '8px',
  },
});

const read = ({ className, condition, property, pseudo }: ReadArgs) =>
  readStylexDeclaration({ className, condition, property, pseudo, rules });

const readKeyframes = (name = '') => {
  const start = resolvedLineCode.indexOf(`@keyframes ${name}{`);

  return start === -1
    ? undefined
    : resolvedLineCode.slice(
        start + `@keyframes ${name}`.length,
        resolvedLineCode.indexOf('"', start),
      );
};

const renderLine = (follows?: ScrollProgressFollows) => {
  const { container } = render(<ScrollProgress follows={follows} />);

  return container.firstElementChild;
};

const classOf = (element: Element | null) =>
  element?.getAttribute('class') ?? undefined;

const readLine = ({
  condition,
  property,
  pseudo,
}: Omit<ReadArgs, 'className'>) =>
  read({ className: classOf(renderLine()), condition, property, pseudo });

const varName = (token: string) => token.slice('var('.length, -1);

const FILL = '{from{scale:0 1;}to{scale:1 1;}}';
const REVEAL = '{from{visibility:visible;}to{visibility:visible;}}';

const FOLLOWS = [
  {
    follows: undefined,
    keyframes: [FILL],
    label: 'the page by default',
    range: undefined,
    timeline: 'scroll(root)',
    visibility: undefined,
  },
  {
    follows: 'page',
    keyframes: [FILL],
    label: 'the page',
    range: undefined,
    timeline: 'scroll(root)',
    visibility: undefined,
  },
  {
    follows: 'element',
    keyframes: [FILL, REVEAL],
    label: 'the followed element',
    range: 'contain 0% entry-crossing 100%,normal',
    timeline: `${TIMELINE},scroll(root)`,
    visibility: 'hidden',
  },
] as const;

const DISPLAY = [
  { condition: '', display: 'none', label: 'anywhere else' },
  {
    condition: SCROLL_DRIVEN,
    display: 'none',
    label: 'with scroll-driven animations under Reduce Motion',
  },
  {
    condition: SHOWN,
    display: 'block',
    label: 'with scroll-driven animations and motion allowed',
  },
] as const;

const PLACEMENT = [
  { property: 'position', value: 'fixed' },
  { property: 'top', value: '0' },
  { property: 'inset-inline', value: '0' },
  { property: 'pointer-events', value: 'none' },
  { property: 'z-index', value: `calc(${zIndex.sticky} + 1)` },
  { property: 'transform-origin', value: 'left' },
  { property: 'transform-origin', pseudo: ':dir(rtl)', value: 'right' },
] as const;

const THEMED = [
  {
    fallback: colors.brandSecondary,
    property: 'background-color',
    token: scrollProgressVars.color,
  },
  {
    fallback: '3px',
    property: 'height',
    token: scrollProgressVars.thickness,
  },
] as const;

afterEach(() => {
  cleanup();
});

describe('ScrollProgress markup', () => {
  it('renders one empty element that assistive technology skips, and hydrates over it without a mismatch', async () => {
    const tree = <ScrollProgress />;
    const container = renderServerMarkup(tree);
    const line = container.firstElementChild;

    expect([
      container.childElementCount,
      line?.getAttribute('aria-hidden'),
      line?.childNodes.length,
    ]).toStrictEqual([1, 'true', 0]);

    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    expect(onRecoverableError).not.toHaveBeenCalled();

    unmount();
  });
});

describe('ScrollProgress timeline', () => {
  it.each(FOLLOWS)(
    'fills along $label',
    ({ follows, keyframes, range, timeline, visibility }) => {
      const className = classOf(renderLine(follows));
      const names = read({ className, property: 'animation-name' })?.split(',');

      expect([
        read({ className, property: 'animation-timeline' }),
        read({ className, property: 'animation-range' }),
        names?.map((name) => readKeyframes(name)),
        read({ className, property: 'visibility' }),
      ]).toStrictEqual([timeline, range, keyframes, visibility]);
    },
  );

  it.each(FOLLOWS)(
    'starts empty along $label until its timeline runs, and runs at the scroll position',
    ({ follows }) => {
      const className = classOf(renderLine(follows));

      expect(
        [
          'scale',
          'animation-duration',
          'animation-fill-mode',
          'animation-timing-function',
        ].map((property) => read({ className, property })),
      ).toStrictEqual(['0 1', 'auto', 'both', 'linear']);
    },
  );

  it('follows the element that carries scrollProgressStyles.followed, through a scrollProgressStyles.scope ancestor', () => {
    expect([
      read({
        className: stylex.props(scrollProgressStyles.followed).className,
        property: 'view-timeline-name',
      }),
      read({
        className: stylex.props(scrollProgressStyles.scope).className,
        property: 'timeline-scope',
      }),
    ]).toStrictEqual([TIMELINE, TIMELINE]);
  });
});

describe('ScrollProgress visibility', () => {
  it.each(DISPLAY)('shows as $display $label', ({ condition, display }) => {
    expect(readLine({ condition, property: 'display' })).toBe(display);
  });

  it('sets display under no other condition', () => {
    const classNames = new Set(classOf(renderLine())?.split(' '));

    expect(
      rules
        .filter(
          (rule) =>
            classNames.has(rule.className) && rule.property === 'display',
        )
        .map((rule) => rule.condition),
    ).toStrictEqual(DISPLAY.map(({ condition }) => condition));
  });
});

describe('ScrollProgress placement', () => {
  it.each(PLACEMENT)(
    'sets $property to $value',
    ({ property, value, ...args }) => {
      const pseudo = 'pseudo' in args ? args.pseudo : undefined;

      expect(readLine({ property, pseudo })).toBe(value);
    },
  );

  it('sits one above the sticky header band', () => {
    expect(
      read({
        className: stylex.props(stickyHeaderStyles.band).className,
        property: 'z-index',
      }),
    ).toBe(zIndex.sticky);
  });
});

describe('ScrollProgress styling', () => {
  it('leaves every scrollProgressVars entry unset', () => {
    const declarations = THEMED.map(({ token }) => `${varName(token)}:initial`);

    expect(
      declarations.filter((declaration) => varsCode.includes(declaration)),
    ).toStrictEqual(declarations);
  });

  it.each(THEMED)(
    'reads $property from scrollProgressVars, falling back to its own value',
    ({ fallback, property, token }) => {
      expect(readLine({ property })).toBe(`var(${varName(token)},${fallback})`);
    },
  );

  it('applies customStylex last, over the colour and the thickness', () => {
    const { container } = render(
      <ScrollProgress customStylex={overrides.thick} />,
    );
    const className = classOf(container.firstElementChild);
    const classNames = new Set(className?.split(' '));

    expect([
      (stylex.props(overrides.thick).className ?? '')
        .split(' ')
        .every((name) => classNames.has(name)),
      read({ className, property: 'background-color' }),
      read({ className, property: 'height' }),
      read({ className, property: 'scale' }),
    ]).toStrictEqual([true, undefined, undefined, '0 1']);
  });
});
