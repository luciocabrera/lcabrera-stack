/**
 * The style recipe for a page change that cross-fades, where one element shared by both
 * pages grows from its place on the first into its place on the second.
 * It styles the browser's own view transition, so a browser without one changes page at once.
 * `motion` turns every duration to zero under reduced motion. It is a variable because StyleX
 * drops a condition written inside `viewTransitionClass`, and an application that resizes a
 * duration keeps the switch.
 */

import * as stylex from '@stylexjs/stylex';

const MOTION_ALLOWED = '@media (prefers-reduced-motion: no-preference)';

export const pageTransitionVars = stylex.defineVars({
  motion: { default: '0', [MOTION_ALLOWED]: '1' },
  pageDuration: '250ms',
  sharedDuration: '480ms',
  sharedEasing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
});

const PAGE_DURATION = `calc(${pageTransitionVars.pageDuration} * ${pageTransitionVars.motion})`;
const SHARED_DURATION = `calc(${pageTransitionVars.sharedDuration} * ${pageTransitionVars.motion})`;

const page = stylex.viewTransitionClass({
  group: { animationDuration: PAGE_DURATION },
});

const sharedElement = stylex.viewTransitionClass({
  group: {
    animationDuration: SHARED_DURATION,
    animationTimingFunction: pageTransitionVars.sharedEasing,
  },
  new: { objectFit: 'cover', height: '100%' },
  old: { objectFit: 'cover', height: '100%' },
});

const stillElement = stylex.viewTransitionClass({
  group: { animationName: 'none' },
  new: { animationName: 'none' },
  old: { display: 'none' },
});

const hooks = stylex.create({
  element: (name: string, transitionClass: string) => ({
    // eslint-disable-next-line @stylexjs/valid-styles -- false positive, case FP-0010: view-transition-class is valid CSS that StyleX compiles; the plugin's allowlist lacks it
    viewTransitionClass: transitionClass,
    viewTransitionName: name,
  }),
});

export const pageTransitionStyles = {
  root: hooks.element('root', page),
  shared: (name: string) => hooks.element(name, sharedElement),
  still: (name: string) => hooks.element(name, stillElement),
} as const;
