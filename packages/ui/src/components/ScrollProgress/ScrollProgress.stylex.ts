import * as stylex from '@stylexjs/stylex';

import { zIndex } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { scrollProgressVars } from '#ui/design-system/tokens/scrollProgress.stylex';
import { stickyHeaderConditions as when } from '#ui/design-system/tokens/stickyHeader.stylex';

const TIMELINE = '--lcabrera-ui-scroll-progress';

const COLOR = `${scrollProgressVars.color.slice(0, -1)}, ${colors.brandSecondary})`;
const THICKNESS = `${scrollProgressVars.thickness.slice(0, -1)}, 3px)`;

const fill = stylex.keyframes({
  from: { scale: '0 1' },
  to: { scale: '1 1' },
});

const fillThroughElement = stylex.keyframes({
  'contain 0%': { scale: '0 1' },
  'entry-crossing 100%': { scale: '1 1' },
  to: { scale: '1 1' },
});

const reveal = stylex.keyframes({
  from: { visibility: 'visible' },
  to: { visibility: 'visible' },
});

export const styles = stylex.create({
  element: {
    animationName: `${fillThroughElement}, ${reveal}`,
    animationTimeline: `${TIMELINE}, scroll(root)`,
    visibility: 'hidden',
  },
  line: {
    insetInline: 0,
    animationDuration: 'auto',
    animationFillMode: 'both',
    animationName: fill,
    animationTimingFunction: 'linear',
    backgroundColor: COLOR,
    display: {
      default: 'none',
      [when.scrollDriven]: {
        default: 'none',
        [when.motionAllowed]: 'block',
      },
    },
    insetBlockStart: 0,
    pointerEvents: 'none',
    position: 'fixed',
    scale: '0 1',
    transformOrigin: {
      default: 'left',
      ':dir(rtl)': 'right',
    },
    zIndex: `calc(${zIndex.sticky} + 1)`,
    height: THICKNESS,
  },
  page: {
    animationTimeline: 'scroll(root)',
  },
});

const marks = stylex.create({
  followed: {
    viewTimelineName: TIMELINE,
  },
  scope: {
    timelineScope: TIMELINE,
  },
});

export const scrollProgressStyles = {
  followed: marks.followed,
  scope: marks.scope,
} as const;
