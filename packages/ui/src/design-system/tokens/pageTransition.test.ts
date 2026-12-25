import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';

import {
  pageTransitionStyles,
  pageTransitionVars,
} from './pageTransition.stylex';

const SOURCES = import.meta.glob<string>('./pageTransition.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const code = await compileStylexCode({
  path: 'design-system/tokens/pageTransition.stylex.ts',
  source: SOURCES['./pageTransition.stylex.ts'] ?? '',
});

const variableOf = (reference: string) => reference.slice('var('.length, -1);

const MOTION = variableOf(pageTransitionVars.motion);

const durationOf = (reference: string) =>
  `animation-duration:calc(${reference} * ${pageTransitionVars.motion})`;

type ReadPartArgs = {
  readonly part: string;
  readonly style: typeof pageTransitionStyles.root;
};

const inlineOf = (style: ReadPartArgs['style']) =>
  stylex.props(style).style as Readonly<Record<string, string>> | undefined;

const readPart = ({ part, style }: ReadPartArgs) => {
  const transitionClass = inlineOf(style)?.['--x-viewTransitionClass'] ?? '';
  const selector = `::view-transition-${part}(*.${transitionClass}){`;
  const start = code.indexOf(selector);

  return start === -1
    ? undefined
    : code.slice(start + selector.length, code.indexOf('}', start));
};

const nameOf = (style: ReadPartArgs['style']) =>
  inlineOf(style)?.['--x-viewTransitionName'];

describe('pageTransitionStyles', () => {
  it('names each element, and the document root by the name the browser gives it', () => {
    expect(nameOf(pageTransitionStyles.root)).toBe('root');
    expect(nameOf(pageTransitionStyles.shared('photo-7'))).toBe('photo-7');
    expect(nameOf(pageTransitionStyles.still('site-header'))).toBe(
      'site-header',
    );
  });

  it('fades the page and moves the shared element for their own durations', () => {
    const shared = pageTransitionStyles.shared('photo-7');

    expect(
      readPart({ part: 'group', style: pageTransitionStyles.root }),
    ).toContain(durationOf(pageTransitionVars.pageDuration));
    expect(readPart({ part: 'group', style: shared })).toContain(
      durationOf(pageTransitionVars.sharedDuration),
    );
  });

  it('gives each element its transition class', () => {
    expect(code).toContain(
      'view-transition-class:var(--x-viewTransitionClass)',
    );
  });

  it('crops the shared element instead of stretching it', () => {
    const style = pageTransitionStyles.shared('photo-7');

    expect(readPart({ part: 'old', style })).toContain('object-fit:cover');
    expect(readPart({ part: 'new', style })).toContain('object-fit:cover');
  });

  it('shows only the new copy of a still element, without animation', () => {
    const style = pageTransitionStyles.still('site-header');

    expect(readPart({ part: 'group', style })).toContain('animation-name:none');
    expect(readPart({ part: 'new', style })).toContain('animation-name:none');
    expect(readPart({ part: 'old', style })).toContain('display:none');
  });

  it('multiplies every duration by zero unless motion is allowed', () => {
    const allowed = code.indexOf(
      '@media (prefers-reduced-motion: no-preference){',
    );

    expect(code.indexOf(`${MOTION}:0;`)).toBeGreaterThan(-1);
    expect(code.indexOf(`${MOTION}:0;`)).toBeLessThan(allowed);
    expect(code.indexOf(`${MOTION}:1;`)).toBeGreaterThan(allowed);
  });
});
