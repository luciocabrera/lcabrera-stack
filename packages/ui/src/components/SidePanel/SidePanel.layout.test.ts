import { describe, expect, it } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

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
});
