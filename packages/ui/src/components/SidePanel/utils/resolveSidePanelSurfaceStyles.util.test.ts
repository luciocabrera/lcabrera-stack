import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { easing, transitions } from '#ui/design-system/tokens/base.stylex';

import type { SidePanelPosition, SidePanelSize } from '../SidePanel.types';

import {
  SIDE_PANEL_MAX_WIDTH_RATIO,
  SIDE_PANEL_MIN_WIDTH,
} from '../SidePanel.constants';
import { sidePanelStyles } from '../SidePanel.stylex';
import { resolveSidePanelSurfaceStyles } from './resolveSidePanelSurfaceStyles.util';

type RunArgs = {
  readonly isPinned?: boolean;
  readonly position?: SidePanelPosition;
  readonly shouldShowOverlay?: boolean;
  readonly size?: SidePanelSize;
  readonly width?: number;
};

type Surface = { readonly className?: string };

const run = ({
  isPinned = false,
  position = 'right',
  shouldShowOverlay = true,
  size = 'md',
  width,
}: RunArgs = {}) =>
  resolveSidePanelSurfaceStyles({
    isPinned,
    position,
    shouldShowOverlay,
    size,
    ...(width !== undefined && { width }),
  });

const declares = ({
  reference,
  surface,
}: {
  readonly reference: string;
  readonly surface: Surface;
}) => {
  const classes = new Set((surface.className ?? '').split(' '));

  return reference.split(' ').every((token) => classes.has(token));
};

const sizeReference = stylex.props(sidePanelStyles.size.md).className ?? '';

const surfaceContract = stylex.create({
  heldInPlace: {
    transform: 'translateX(0)',
  },
  painted: {
    display: 'flex',
  },
  paintedWhileOpen: {
    display: {
      '[open]': 'flex',
      default: 'none',
    },
  },
  slidesFromLeft: {
    transform: {
      '[open]': {
        '@starting-style': 'translateX(-100%)',
        default: 'translateX(0)',
      },
      default: 'translateX(-100%)',
    },
  },
  slidesFromRight: {
    transform: {
      '[open]': {
        '@starting-style': 'translateX(100%)',
        default: 'translateX(0)',
      },
      default: 'translateX(100%)',
    },
  },
  slidesWhileMotionIsAllowed: {
    transition: {
      '@media (prefers-reduced-motion: no-preference)': `transform ${transitions.normal} ${easing.easeInOut}, display ${transitions.normal} ${easing.easeInOut} allow-discrete, overlay ${transitions.normal} ${easing.easeInOut} allow-discrete`,
    },
  },
  still: {
    transition: 'none',
  },
});

describe('resolveSidePanelSurfaceStyles', () => {
  it('paints the size variant while no reader has resized the panel', () => {
    const surface = run();

    expect({
      declaresSize: declares({ reference: sizeReference, surface }),
      inlineWidth: surface.style,
    }).toStrictEqual({ declaresSize: true, inlineWidth: undefined });
  });

  it('lets a resized width replace the size variant rather than sit beside it', () => {
    const surface = run({ width: 500 });

    expect({
      clamped: Object.values(surface.style ?? {}).includes(
        `max(${SIDE_PANEL_MIN_WIDTH}px, min(500px, ${SIDE_PANEL_MAX_WIDTH_RATIO * 100}vw))`,
      ),
      declaresSize: declares({ reference: sizeReference, surface }),
    }).toStrictEqual({ clamped: true, declaresSize: false });
  });

  it('paints a dialog only while it is natively open, so a shut one takes no focus', () => {
    const painted = stylex.props(surfaceContract.painted).className ?? '';
    const paintedWhileOpen =
      stylex.props(surfaceContract.paintedWhileOpen).className ?? '';
    const pinned = run({ isPinned: true });

    expect({
      dialog: {
        painted: declares({ reference: painted, surface: run() }),
        paintedWhileOpen: declares({
          reference: paintedWhileOpen,
          surface: run(),
        }),
      },
      pinned: {
        painted: declares({ reference: painted, surface: pinned }),
        paintedWhileOpen: declares({
          reference: paintedWhileOpen,
          surface: pinned,
        }),
      },
    }).toStrictEqual({
      dialog: { painted: false, paintedWhileOpen: true },
      pinned: { painted: true, paintedWhileOpen: false },
    });
  });

  it('slides a dialog in from its own edge as it opens, and holds a pinned panel still', () => {
    const contracts = {
      heldInPlace: stylex.props(surfaceContract.heldInPlace).className ?? '',
      slidesFromLeft:
        stylex.props(surfaceContract.slidesFromLeft).className ?? '',
      slidesFromRight:
        stylex.props(surfaceContract.slidesFromRight).className ?? '',
    };
    const surfaces = {
      leftDialog: run({ position: 'left' }),
      leftPinned: run({ isPinned: true, position: 'left' }),
      rightDialog: run(),
      rightPinned: run({ isPinned: true }),
    };

    expect(
      Object.fromEntries(
        Object.entries(surfaces).map(([name, surface]) => [
          name,
          Object.entries(contracts)
            .filter(([, reference]) => declares({ reference, surface }))
            .map(([contract]) => contract),
        ]),
      ),
    ).toStrictEqual({
      leftDialog: ['slidesFromLeft'],
      leftPinned: ['heldInPlace'],
      rightDialog: ['slidesFromRight'],
      rightPinned: ['heldInPlace'],
    });
  });

  it('slides only for a reader who has not asked for reduced motion', () => {
    const surface = run();

    expect({
      slides: declares({
        reference:
          stylex.props(surfaceContract.slidesWhileMotionIsAllowed).className ??
          '',
        surface,
      }),
      still: declares({
        reference: stylex.props(surfaceContract.still).className ?? '',
        surface,
      }),
    }).toStrictEqual({ slides: true, still: true });
  });

  it('anchors the panel to the edge it opens from', () => {
    const reference =
      stylex.props(sidePanelStyles.position.left).className ?? '';

    expect({
      left: declares({ reference, surface: run({ position: 'left' }) }),
      right: declares({ reference, surface: run() }),
    }).toStrictEqual({ left: true, right: false });
  });

  it('drops the backdrop when the panel shows no overlay', () => {
    const reference =
      stylex.props(sidePanelStyles.withBackdrop).className ?? '';

    expect({
      overlaid: declares({ reference, surface: run() }),
      plain: declares({
        reference,
        surface: run({ shouldShowOverlay: false }),
      }),
    }).toStrictEqual({ overlaid: true, plain: false });
  });

  it('adds the pinned surface only to a pinned panel', () => {
    const reference = stylex.props(sidePanelStyles.pinned).className ?? '';

    expect({
      dialog: declares({ reference, surface: run() }),
      pinned: declares({ reference, surface: run({ isPinned: true }) }),
    }).toStrictEqual({ dialog: false, pinned: true });
  });

  it('caps only a dialog panel at the viewport', () => {
    const reference = stylex.props(sidePanelStyles.viewportCap).className ?? '';

    expect({
      dialog: declares({ reference, surface: run() }),
      nonModal: declares({
        reference,
        surface: run({ shouldShowOverlay: false }),
      }),
      pinned: declares({ reference, surface: run({ isPinned: true }) }),
      resized: declares({ reference, surface: run({ width: 500 }) }),
    }).toStrictEqual({
      dialog: true,
      nonModal: true,
      pinned: false,
      resized: true,
    });
  });
});
