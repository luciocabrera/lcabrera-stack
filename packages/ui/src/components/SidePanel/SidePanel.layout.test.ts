import { describe, expect, it } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import type { SidePanelSize } from './SidePanel.types';

import { resolveSidePanelSurfaceStyles } from './utils';

const SOURCES = import.meta.glob<string>('./SidePanel.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/SidePanel/SidePanel.stylex.ts',
    source: SOURCES['./SidePanel.stylex.ts'] ?? '',
  },
]);

const surfaces = {
  modal: resolveSidePanelSurfaceStyles({
    position: 'right',
    shouldShowOverlay: true,
    size: 'md',
  }),
  nonModal: resolveSidePanelSurfaceStyles({
    position: 'left',
    shouldShowOverlay: false,
    size: 'md',
  }),
  pinned: resolveSidePanelSurfaceStyles({
    isPinned: true,
    position: 'left',
    shouldShowOverlay: false,
    size: 'md',
  }),
};

const PRESET_WIDTHS: Readonly<Record<SidePanelSize, string>> = {
  lg: '32rem',
  md: '26rem',
  rail: '4.5rem',
  sm: '20rem',
  xs: '16rem',
  xxs: '2.5rem',
};

const presets: readonly SidePanelSize[] = [
  'lg',
  'md',
  'rail',
  'sm',
  'xs',
  'xxs',
];

type ReadSurfaceArgs = {
  readonly className: string | undefined;
  readonly property: string;
};

const readSurface = ({ className, property }: ReadSurfaceArgs) =>
  readStylexDeclaration({ className, property, rules });

const readWidthBox = (className: string | undefined) => ({
  boxSizing: readSurface({ className, property: 'box-sizing' }),
  maxWidth: readSurface({ className, property: 'max-width' }),
  width: readSurface({ className, property: 'width' }),
});

type ReadArgs = {
  readonly property: string;
  readonly pseudo?: string;
  readonly surface: keyof typeof surfaces;
};

const read = ({ property, pseudo, surface }: ReadArgs) =>
  readStylexDeclaration({
    className: surfaces[surface].className,
    property,
    pseudo,
    rules,
  });

describe('the SidePanel scroll and viewport layout', () => {
  it('compiles the SidePanel style module', () => {
    expect(rules.length).toBeGreaterThan(0);
  });

  it('stops a scroll inside a dialog panel from chaining to the page, with or without an overlay', () => {
    expect({
      modal: read({ property: 'overscroll-behavior', surface: 'modal' }),
      nonModal: read({ property: 'overscroll-behavior', surface: 'nonModal' }),
    }).toStrictEqual({ modal: 'contain', nonModal: 'contain' });
  });

  it('makes the backdrop a scroll container that contains a wheel over it', () => {
    expect({
      overflow: read({
        property: 'overflow',
        pseudo: '::backdrop',
        surface: 'modal',
      }),
      overscroll: read({
        property: 'overscroll-behavior',
        pseudo: '::backdrop',
        surface: 'modal',
      }),
    }).toStrictEqual({ overflow: 'hidden', overscroll: 'contain' });
  });

  it('leaves the scroll chain of a pinned panel to the page it sits in', () => {
    expect(read({ property: 'overscroll-behavior', surface: 'pinned' })).toBe(
      'auto',
    );
  });

  it('sizes a dialog panel to the dynamic viewport, and a pinned one to its container', () => {
    expect({
      modal: read({ property: 'height', surface: 'modal' }),
      nonModal: read({ property: 'height', surface: 'nonModal' }),
      pinned: read({ property: 'height', surface: 'pinned' }),
    }).toStrictEqual({ modal: '100dvh', nonModal: '100dvh', pinned: '100%' });
  });

  it('keeps every size preset at its width and caps its border box at the viewport, with or without an overlay', () => {
    const measured = Object.fromEntries(
      presets.flatMap((size) =>
        [true, false].map((shouldShowOverlay) => [
          `${size}:${shouldShowOverlay ? 'modal' : 'nonModal'}`,
          readWidthBox(
            resolveSidePanelSurfaceStyles({
              position: shouldShowOverlay ? 'right' : 'left',
              shouldShowOverlay,
              size,
            }).className,
          ),
        ]),
      ),
    );

    expect(measured).toStrictEqual(
      Object.fromEntries(
        presets.flatMap((size) =>
          ['modal', 'nonModal'].map((surface) => [
            `${size}:${surface}`,
            {
              boxSizing: 'border-box',
              maxWidth: '100%',
              width: PRESET_WIDTHS[size],
            },
          ]),
        ),
      ),
    );
  });

  it('caps a resized dialog panel at the viewport, so its own floor cannot push it past a narrow screen', () => {
    const { boxSizing, maxWidth } = readWidthBox(
      resolveSidePanelSurfaceStyles({
        position: 'right',
        shouldShowOverlay: true,
        size: 'md',
        width: 500,
      }).className,
    );

    expect({ boxSizing, maxWidth }).toStrictEqual({
      boxSizing: 'border-box',
      maxWidth: '100%',
    });
  });

  it('leaves the width of a pinned panel to the layout it sits in', () => {
    const maxWidth = read({ property: 'max-width', surface: 'pinned' });

    expect({
      boxSizing: read({ property: 'box-sizing', surface: 'pinned' }),
      uncapped: maxWidth === undefined || maxWidth === 'none',
    }).toStrictEqual({ boxSizing: undefined, uncapped: true });
  });
});
