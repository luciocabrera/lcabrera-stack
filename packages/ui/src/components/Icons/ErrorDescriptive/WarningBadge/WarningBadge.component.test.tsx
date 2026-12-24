// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { WarningBadge } from './WarningBadge.component';

type DeclarationsOfArgs = {
  readonly condition?: string;
  readonly element: Element;
  readonly properties: readonly string[];
};

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const SOURCES = import.meta.glob<string>('./WarningBadge.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/Icons/ErrorDescriptive/WarningBadge/WarningBadge.stylex.ts',
    source: SOURCES['./WarningBadge.stylex.ts'] ?? '',
  },
]);

const declarationsOf = ({
  condition = '',
  element,
  properties,
}: DeclarationsOfArgs) => {
  const className = element.getAttribute('class') ?? '';

  return Object.fromEntries(
    properties.map((property) => [
      property,
      readStylexDeclaration({ className, condition, property, rules }),
    ]),
  );
};

const isAnimated = (element: Element) =>
  declarationsOf({ element, properties: ['animation-name'] })[
    'animation-name'
  ] !== undefined;

const renderBadge = () => {
  const { container } = render(
    <svg viewBox='0 0 360 220'>
      <title>Warning</title>
      <WarningBadge />
    </svg>,
  );
  const placement = container.querySelector(':scope > svg > g');

  if (placement === null) throw new Error('The badge rendered no group');

  const animated = [...container.querySelectorAll('*')].filter((element) =>
    isAnimated(element),
  );

  return { animated, placement };
};

const renderAnimated = () => {
  const { animated, placement } = renderBadge();
  const [first, ...others] = animated;

  if (first === undefined || others.length > 0) {
    throw new Error('Expected exactly one animated element');
  }

  return { animated: first, placement };
};

const describeShapes = (group: Element) =>
  [...group.children].map((shape) => ({
    attributes: Object.fromEntries(
      shape
        .getAttributeNames()
        .filter((name) => name !== 'class')
        .map((name) => [name, shape.getAttribute(name)]),
    ),
    tag: shape.tagName.toLowerCase(),
  }));

afterEach(cleanup);

describe('WarningBadge placement', () => {
  it('places the badge with a translate on a group that carries no animation', () => {
    const { animated, placement } = renderBadge();

    expect(placement.getAttribute('transform')).toBe('translate(240,70)');
    expect(isAnimated(placement)).toBe(false);
    expect(animated).toHaveLength(1);
  });

  it('animates a group inside the placement group that sets no transform attribute', () => {
    const { animated, placement } = renderBadge();

    expect(animated.map((element) => element.parentElement)).toStrictEqual([
      placement,
    ]);
    expect(
      animated.map((element) => element.hasAttribute('transform')),
    ).toStrictEqual([false]);
  });

  it('sets the bounce group transform origin to its own centre, not a view box coordinate', () => {
    expect(
      declarationsOf({
        element: renderAnimated().animated,
        properties: ['transform-box', 'transform-origin'],
      }),
    ).toStrictEqual({
      'transform-box': 'fill-box',
      'transform-origin': 'center',
    });
  });

  it('draws the badge and its mark centred on the placement origin', () => {
    expect(describeShapes(renderAnimated().animated)).toStrictEqual([
      { attributes: { cx: '0', cy: '0', r: '14' }, tag: 'circle' },
      {
        attributes: { height: '8', rx: '1', width: '3', x: '-1.5', y: '-6' },
        tag: 'rect',
      },
      { attributes: { cx: '0', cy: '6', r: '2.2' }, tag: 'circle' },
    ]);
  });
});

describe('WarningBadge colours', () => {
  it('fills the badge with the warning colour and the mark with the warning text colour', () => {
    const fills = [...renderAnimated().animated.children].map(
      (shape) => declarationsOf({ element: shape, properties: ['fill'] }).fill,
    );

    expect(fills).toStrictEqual([
      colors.warning,
      colors.warningText,
      colors.warningText,
    ]);
    expect(colors.warningText).not.toBe(colors.warning);
  });
});

describe('WarningBadge under reduced motion', () => {
  it('stops the bounce after one near-instant run, leaving the badge on the placement group', () => {
    const { animated, placement } = renderAnimated();

    expect(
      declarationsOf({
        condition: REDUCED_MOTION,
        element: animated,
        properties: ['animation-duration', 'animation-iteration-count'],
      }),
    ).toStrictEqual({
      'animation-duration': '.01ms',
      'animation-iteration-count': '1',
    });
    expect(placement.getAttribute('transform')).toBe('translate(240,70)');
  });
});
