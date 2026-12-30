// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import { TabsCompletePanelsContext } from '../contexts/TabsCompletePanelsContext/TabsCompletePanelsContext.context';
import { TabsPanelEdgesContext } from '../contexts/TabsPanelEdgesContext/TabsPanelEdgesContext.context';
import { TabsSharedEdgesContext } from '../contexts/TabsSharedEdgesContext/TabsSharedEdgesContext.context';
import { TABS_FIXTURE as tabs } from '../Tabs.fixtures';
import { TabsContent } from './TabsContent.component';

type EffectfulProps = {
  readonly onChange: (isOn: boolean) => void;
};

type Heights = {
  readonly clientHeight: number;
  readonly scrollHeight: number;
};

type RenderInPanelArgs = {
  readonly hasPanelEdges?: boolean;
  readonly isOuterFlush?: boolean;
  readonly shouldFillHeight?: boolean;
};

type RenderScrollAreaArgs = {
  readonly hasSharedEdges?: boolean;
  readonly heights?: Heights;
  readonly shouldFillHeight?: boolean;
};

const referenceStyles = stylex.create({
  closed: { display: 'none' },
  gutter: { scrollbarGutter: 'stable both-edges' },
  inset: { paddingInline: spacing.sm },
  panelArea: { overflowX: 'hidden' },
  panelInset: {
    paddingInline: `max(2px, calc(${spacing.sm} - (100cqi - 100%) / 2))`,
  },
  ringRoom: {
    marginInline: `calc(-1 * ${spacing.xxs})`,
    paddingInline: spacing.xxs,
  },
  thinBar: { scrollbarWidth: 'thin' },
});

const FITS: Heights = { clientHeight: 300, scrollHeight: 300 };

const OVERFLOWS: Heights = { clientHeight: 300, scrollHeight: 600 };

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const renderScrollArea = ({
  hasSharedEdges = false,
  heights = FITS,
  shouldFillHeight = true,
}: RenderScrollAreaArgs = {}) => {
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(
    heights.clientHeight,
  );
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(
    heights.scrollHeight,
  );
  const observer = stubResizeObserver();
  const { container } = render(
    <TabsSharedEdgesContext value={hasSharedEdges}>
      <TabsContent
        activeTab='outer'
        shouldFillHeight={shouldFillHeight}
        tabs={[
          {
            children: (
              <TabsContent
                activeTab='inner'
                shouldFillHeight
                tabs={[{ children: 'Inner', header: 'Inner', key: 'inner' }]}
              />
            ),
            header: 'Outer',
            key: 'outer',
          },
        ]}
      />
    </TabsSharedEdgesContext>,
  );
  const areaOf = (id: string) => {
    const area = container.querySelector(`#tabpanel-${id}`)?.parentElement;

    if (!area) throw new Error(`The ${id} panel is not rendered.`);

    return area;
  };
  const hasThinBar = (id: string) =>
    hasStylexStyle({ element: areaOf(id), style: referenceStyles.thinBar });
  const borrowsRingRoom = (id: string) =>
    hasStylexStyle({ element: areaOf(id), style: referenceStyles.ringRoom });
  const reservesGutter = (id: string) =>
    hasStylexStyle({ element: areaOf(id), style: referenceStyles.gutter });

  return { borrowsRingRoom, hasThinBar, observer, reservesGutter };
};

const toClassNames = (element: Element | null) =>
  (element?.getAttribute('class') ?? '').split(' ').filter(Boolean);

const insetClassNames = (stylex.props(referenceStyles.inset).className ?? '')
  .split(' ')
  .filter(Boolean);

const renderPaddingPair = () => {
  render(
    <TabsContent
      activeTab='padded'
      shouldFillHeight
      tabs={[
        { children: <span>Padded</span>, header: 'Padded', key: 'padded' },
        {
          children: <span>Flush</span>,
          hasPadding: false,
          header: 'Flush',
          key: 'flush',
        },
      ]}
    />,
  );

  return {
    flush: toClassNames(document.querySelector('#tabpanel-flush')),
    padded: toClassNames(document.querySelector('#tabpanel-padded')),
  };
};

describe('TabsContent', () => {
  it('keeps every panel mounted, including hidden ones', () => {
    render(<TabsContent activeTab='a' shouldFillHeight tabs={tabs} />);
    expect(screen.getAllByRole('tabpanel', { hidden: true })).toHaveLength(3);
    expect(screen.getByText('Content A')).not.toBeNull();
    expect(screen.getByText('Content B')).not.toBeNull();
    expect(screen.getByText('Content C')).not.toBeNull();
  });

  it('shows only the active panel', () => {
    render(<TabsContent activeTab='b' shouldFillHeight tabs={tabs} />);
    const visiblePanels = screen.getAllByRole('tabpanel');
    expect(visiblePanels).toHaveLength(1);
    expect(visiblePanels[0]?.getAttribute('id')).toBe('tabpanel-b');
  });

  it('takes the closed panels out of the layout, whose own display beats the hidden attribute', () => {
    render(<TabsContent activeTab='b' shouldFillHeight tabs={tabs} />);
    const panels = screen.getAllByRole('tabpanel', { hidden: true });

    expect(
      panels.map((element) => ({
        hasNoBox: hasStylexStyle({ element, style: referenceStyles.closed }),
        isHidden: element.hidden,
      })),
    ).toEqual([
      { hasNoBox: true, isHidden: true },
      { hasNoBox: false, isHidden: false },
      { hasNoBox: true, isHidden: true },
    ]);
  });

  it('wires each panel to its tab button via ARIA attributes', () => {
    render(<TabsContent activeTab='a' shouldFillHeight tabs={tabs} />);
    const panels = screen.getAllByRole('tabpanel', { hidden: true });
    for (const [index, tab] of tabs.entries()) {
      expect(panels[index]?.getAttribute('id')).toBe(`tabpanel-${tab.key}`);
      expect(panels[index]?.getAttribute('aria-labelledby')).toBe(
        `tab-${tab.key}`,
      );
    }
  });

  it('makes panels focusable', () => {
    render(<TabsContent activeTab='a' shouldFillHeight tabs={tabs} />);
    const visiblePanels = screen.getAllByRole('tabpanel');
    expect(visiblePanels[0]?.getAttribute('tabIndex')).toBe('0');
  });
});

describe('TabsContent horizontal inset', () => {
  it('compiles a non-empty reference for the inset it is looking for', () => {
    expect(
      insetClassNames.length,
      'The reference declaration compiled to no class, so every case below would pass without checking anything.',
    ).toBeGreaterThan(0);
  });

  it('insets a tab that says nothing about padding', () => {
    const { padded } = renderPaddingPair();

    expect(
      insetClassNames.every((className) => padded.includes(className)),
      'A tab that declares no `hasPadding` no longer carries the inset declaration, so the inset is not the default.',
    ).toBe(true);
  });

  it('drops the inset from a tab that opts out of it', () => {
    const { flush } = renderPaddingPair();

    expect(
      insetClassNames.some((className) => flush.includes(className)),
      '`hasPadding: false` left the inset declaration on the panel.',
    ).toBe(false);
  });
});

describe('TabsContent scroll bar gutter', () => {
  it('reserves the gutter from its first layout, before anything is measured', () => {
    const { reservesGutter } = renderScrollArea();

    expect(reservesGutter('outer')).toBe(true);
  });

  it('reserves no gutter while the panels fit, where they share the edges of the strip', async () => {
    const { observer, reservesGutter } = renderScrollArea({
      hasSharedEdges: true,
    });

    await waitFor(() => expect(observer.callbacks).not.toHaveLength(0));
    observer.resize();

    expect(reservesGutter('outer')).toBe(false);
  });

  it('reserves the gutter once the panels have overflowed, where they share the edges of the strip', async () => {
    const { reservesGutter } = renderScrollArea({
      hasSharedEdges: true,
      heights: OVERFLOWS,
    });

    await waitFor(() => expect(reservesGutter('outer')).toBe(true));
  });

  it('keeps the shared edges to its own scroll area, so tabs inside a panel reserve their gutter', () => {
    const { reservesGutter } = renderScrollArea({ hasSharedEdges: true });

    expect([reservesGutter('outer'), reservesGutter('inner')]).toEqual([
      false,
      true,
    ]);
  });
});

describe('TabsContent scroll bar', () => {
  it('is thin where the panels keep its room inside, and as wide as the browser draws it where they share the edges of the strip', async () => {
    const { hasThinBar, reservesGutter } = renderScrollArea({
      hasSharedEdges: true,
      heights: OVERFLOWS,
    });

    await waitFor(() => expect(reservesGutter('outer')).toBe(true));

    expect([hasThinBar('outer'), hasThinBar('inner')]).toEqual([false, true]);
  });

  it('is left alone without a scroll area', () => {
    expect(
      renderScrollArea({ shouldFillHeight: false }).hasThinBar('outer'),
    ).toBe(false);
  });
});

describe('TabsContent shared edges', () => {
  it('moves its edges out by the width of the bar once it has overflowed', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(415);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
    renderScrollArea({ hasSharedEdges: true, heights: OVERFLOWS });
    const area = document.querySelector('#tabpanel-outer')?.parentElement;

    await waitFor(() => expect(area?.getAttribute('style')).toContain('15px'));
  });

  it('borrows room for a focus ring past the strip edges, where the panels share them', () => {
    const { borrowsRingRoom } = renderScrollArea({ hasSharedEdges: true });

    expect([borrowsRingRoom('outer'), borrowsRingRoom('inner')]).toEqual([
      true,
      false,
    ]);
  });

  it('borrows no room on its own', () => {
    expect(renderScrollArea().borrowsRingRoom('outer')).toBe(false);
  });

  it('borrows no room and reserves no gutter without a scroll area', () => {
    const { borrowsRingRoom, reservesGutter } = renderScrollArea({
      hasSharedEdges: true,
      shouldFillHeight: false,
    });

    expect([borrowsRingRoom('outer'), reservesGutter('outer')]).toEqual([
      false,
      false,
    ]);
  });

  it.each([
    { expected: 0, hasSharedEdges: false, shouldFillHeight: true },
    { expected: 0, hasSharedEdges: true, shouldFillHeight: false },
    { expected: 1, hasSharedEdges: true, shouldFillHeight: true },
  ])(
    'observes $expected scroll area with hasSharedEdges $hasSharedEdges and shouldFillHeight $shouldFillHeight',
    async ({ expected, hasSharedEdges, shouldFillHeight }) => {
      const { observer } = renderScrollArea({
        hasSharedEdges,
        shouldFillHeight,
      });

      await Promise.resolve();

      expect(observer.callbacks).toHaveLength(expected);
    },
  );
});

const Effectful = ({ onChange }: EffectfulProps) => {
  useEffect(() => {
    onChange(true);

    return () => {
      onChange(false);
    };
  }, [onChange]);

  return 'Effectful';
};

const renderInPanel = ({
  hasPanelEdges = true,
  isOuterFlush = true,
  shouldFillHeight = true,
}: RenderInPanelArgs = {}) => {
  const { container } = render(
    <TabsPanelEdgesContext value={hasPanelEdges}>
      <TabsContent
        activeTab='outer'
        shouldFillHeight={shouldFillHeight}
        tabs={[
          {
            children: (
              <TabsContent
                activeTab='inner'
                shouldFillHeight
                tabs={[{ children: 'Inner', header: 'Inner', key: 'inner' }]}
              />
            ),
            hasPadding: !isOuterFlush,
            header: 'Outer',
            key: 'outer',
          },
        ]}
      />
    </TabsPanelEdgesContext>,
  );

  return (id: string) => {
    const element = container.querySelector(`#tabpanel-${id}`);
    const area = element?.parentElement;

    if (!element || !area) throw new Error(`The ${id} panel is not rendered.`);

    return {
      hasGutter: hasStylexStyle({
        element: area,
        style: referenceStyles.gutter,
      }),
      hasPanelInset: hasStylexStyle({
        element,
        style: referenceStyles.panelInset,
      }),
      isPanelArea: hasStylexStyle({
        element: area,
        style: referenceStyles.panelArea,
      }),
    };
  };
};

const IN_PANEL = { hasGutter: true, hasPanelInset: true, isPanelArea: true };

const ON_ITS_OWN = {
  hasGutter: true,
  hasPanelInset: false,
  isPanelArea: false,
};

describe('TabsContent in a side panel', () => {
  it('keeps the room of the scroll bar on both sides, as part of the inset', () => {
    expect(renderInPanel({ isOuterFlush: false })('outer')).toEqual(IN_PANEL);
  });

  it('leaves the inset and the room of the bar to the tabs inside a tab without padding', () => {
    const readPanel = renderInPanel();

    expect(readPanel('outer')).toEqual({
      hasGutter: false,
      hasPanelInset: false,
      isPanelArea: false,
    });
    expect(readPanel('inner')).toEqual(IN_PANEL);
  });

  it('ends at a tab with padding, whose own tabs are narrower than the panel', () => {
    expect(renderInPanel({ isOuterFlush: false })('inner')).toEqual(ON_ITS_OWN);
  });

  it('changes nothing outside a side panel', () => {
    const readPanel = renderInPanel({ hasPanelEdges: false });

    expect(readPanel('inner')).toEqual(ON_ITS_OWN);
  });

  it('changes nothing without a scroll area', () => {
    const readPanel = renderInPanel({
      isOuterFlush: false,
      shouldFillHeight: false,
    });

    expect(readPanel('outer')).toEqual({ ...ON_ITS_OWN, hasGutter: false });
  });
});

describe('TabsContent under TabsCompletePanelsContext', () => {
  it.each([
    { calls: [], hasCompletePanels: false },
    { calls: [[true], [false]], hasCompletePanels: true },
  ])(
    'runs the effects of a closed panel $calls when it is $hasCompletePanels',
    ({ calls, hasCompletePanels }) => {
      const onChange = vi.fn<(isOn: boolean) => void>();
      render(
        <TabsCompletePanelsContext value={hasCompletePanels}>
          <TabsContent
            activeTab='open'
            shouldFillHeight
            tabs={[
              { children: 'Open', header: 'Open', key: 'open' },
              {
                children: <Effectful onChange={onChange} />,
                header: 'Closed',
                key: 'closed',
              },
            ]}
          />
        </TabsCompletePanelsContext>,
      );

      expect(onChange.mock.calls).toEqual(calls);
    },
  );

  it.each([
    { hasCompletePanels: false, isRendered: false },
    { hasCompletePanels: true, isRendered: true },
  ])(
    'renders a closed panel on the server: $isRendered with complete panels $hasCompletePanels',
    ({ hasCompletePanels, isRendered }) => {
      const markup = renderToString(
        <TabsCompletePanelsContext value={hasCompletePanels}>
          <TabsContent activeTab='a' shouldFillHeight tabs={tabs} />
        </TabsCompletePanelsContext>,
      );

      expect(markup).toContain('Content A');
      expect(markup.includes('Content B')).toBe(isRendered);
    },
  );
});
