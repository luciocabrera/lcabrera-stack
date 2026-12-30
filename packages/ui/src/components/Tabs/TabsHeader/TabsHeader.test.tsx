// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TabsHeaderProps } from './TabsHeader.types';

import { focusedTab, TABS_FIXTURE as tabs } from '../Tabs.fixtures';
import { TabsHeader } from './TabsHeader.component';

afterEach(() => {
  cleanup();
});

describe('TabsHeader', () => {
  it('renders one tab button per tab', () => {
    render(
      <TabsHeader
        activeTab='a'
        isBusy={false}
        label='Settings tabs'
        onSelectTab={vi.fn()}
        tabs={tabs}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Tab A' })).not.toBeNull();
    expect(screen.getByRole('tab', { name: 'Tab B' })).not.toBeNull();
    expect(screen.getByRole('tab', { name: 'Tab C' })).not.toBeNull();
  });

  it('marks the active tab as selected with roving tabindex', () => {
    render(
      <TabsHeader
        activeTab='b'
        isBusy={false}
        label='Settings tabs'
        onSelectTab={vi.fn()}
        tabs={tabs}
      />,
    );
    const tabB = screen.getByRole('tab', { name: 'Tab B' });
    const tabA = screen.getByRole('tab', { name: 'Tab A' });
    expect(tabB.getAttribute('aria-selected')).toBe('true');
    expect(tabB.getAttribute('tabIndex')).toBe('0');
    expect(tabA.getAttribute('aria-selected')).toBe('false');
    expect(tabA.getAttribute('tabIndex')).toBe('-1');
  });

  it('wires each tab button to its panel via ARIA attributes', () => {
    render(
      <TabsHeader
        activeTab='a'
        isBusy={false}
        label='Settings tabs'
        onSelectTab={vi.fn()}
        tabs={tabs}
      />,
    );
    const tabA = screen.getByRole('tab', { name: 'Tab A' });
    expect(tabA.getAttribute('id')).toBe('tab-a');
    expect(tabA.getAttribute('aria-controls')).toBe('tabpanel-a');
  });

  it('calls onSelectTab with the clicked tab key', () => {
    const onSelectTab = vi.fn();
    render(
      <TabsHeader
        activeTab='a'
        isBusy={false}
        label='Settings tabs'
        onSelectTab={onSelectTab}
        tabs={tabs}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Tab B' }));
    expect(onSelectTab).toHaveBeenCalledWith('b');
  });

  it('selects and focuses the next tab on ArrowRight', () => {
    const onSelectTab = vi.fn();
    render(
      <TabsHeader
        activeTab='a'
        isBusy={false}
        label='Settings tabs'
        onSelectTab={onSelectTab}
        tabs={tabs}
      />,
    );
    fireEvent.keyDown(focusedTab(), { key: 'ArrowRight' });
    expect(onSelectTab).toHaveBeenCalledWith('b');
    expect(document.activeElement).toBe(
      screen.getByRole('tab', { name: 'Tab B' }),
    );
  });

  it.each([
    { activeTab: 'b', expected: 'a', name: 'the previous tab' },
    { activeTab: 'a', expected: 'c', name: 'the last tab, wrapping' },
  ])('ArrowLeft from $activeTab selects $name', ({ activeTab, expected }) => {
    const onSelectTab = vi.fn();
    render(
      <TabsHeader
        activeTab={activeTab}
        isBusy={false}
        label='Settings tabs'
        onSelectTab={onSelectTab}
        tabs={tabs}
      />,
    );

    fireEvent.keyDown(focusedTab(), { key: 'ArrowLeft' });

    expect(onSelectTab).toHaveBeenCalledWith(expected);
  });

  it('selects the first tab on Home and the last on End', () => {
    const onSelectTab = vi.fn();
    render(
      <TabsHeader
        activeTab='b'
        isBusy={false}
        label='Settings tabs'
        onSelectTab={onSelectTab}
        tabs={tabs}
      />,
    );
    fireEvent.keyDown(focusedTab(), { key: 'Home' });
    expect(onSelectTab).toHaveBeenCalledWith('a');
    fireEvent.keyDown(focusedTab(), { key: 'End' });
    expect(onSelectTab).toHaveBeenCalledWith('c');
  });

  it('ignores keys that are not part of tab navigation', () => {
    const onSelectTab = vi.fn();
    render(
      <TabsHeader
        activeTab='a'
        isBusy={false}
        label='Settings tabs'
        onSelectTab={onSelectTab}
        tabs={tabs}
      />,
    );
    fireEvent.keyDown(focusedTab(), { key: 'Enter' });
    expect(onSelectTab).not.toHaveBeenCalled();
  });

  it('disables all tab buttons when busy', () => {
    render(
      <TabsHeader
        activeTab='a'
        isBusy
        label='Settings tabs'
        onSelectTab={vi.fn()}
        tabs={tabs}
      />,
    );
    const tabButtons = screen.getAllByRole('tab');
    expect(tabButtons).toHaveLength(3);
    for (const tabButton of tabButtons) {
      expect((tabButton as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('ignores keyboard navigation when busy', () => {
    const onSelectTab = vi.fn();
    render(
      <TabsHeader
        activeTab='a'
        isBusy
        label='Settings tabs'
        onSelectTab={onSelectTab}
        tabs={tabs}
      />,
    );
    fireEvent.keyDown(focusedTab(), { key: 'ArrowRight' });
    expect(onSelectTab).not.toHaveBeenCalled();
  });

  it('falls back to the first tab as navigation origin when activeTab is unknown', () => {
    const onSelectTab = vi.fn();
    render(
      <TabsHeader
        activeTab='missing-tab'
        isBusy={false}
        label='Settings tabs'
        onSelectTab={onSelectTab}
        tabs={tabs}
      />,
    );
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Tab A' }), {
      key: 'ArrowRight',
    });
    expect(onSelectTab).toHaveBeenCalledWith('b');
  });
});

type StubViewportArgs = {
  readonly clientWidth: number;
  readonly scrollLeft?: number;
  readonly scrollWidth: number;
  readonly tabLeft?: number;
};

const VIEWPORT_LEFT = 640;

const LEADING_TAB = {
  children: <span>Content Z</span>,
  header: 'Tab Z',
  key: 'z',
};

const stubViewport = ({
  clientWidth,
  scrollLeft = 0,
  scrollWidth,
  tabLeft = VIEWPORT_LEFT,
}: StubViewportArgs) => {
  const position = { current: scrollLeft };

  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(
    clientWidth,
  );
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(
    scrollWidth,
  );
  vi.spyOn(Element.prototype, 'scrollLeft', 'get').mockImplementation(
    () => position.current,
  );
  vi.spyOn(Element.prototype, 'scrollLeft', 'set').mockImplementation(
    (next: number) => {
      position.current = next;
    },
  );
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function boundingBox(this: Element) {
      const isTab = this.getAttribute('role') === 'tab';
      const left = isTab ? tabLeft : VIEWPORT_LEFT;

      return {
        left,
        right: isTab ? left : VIEWPORT_LEFT + clientWidth,
      } as DOMRect;
    },
  );

  return position;
};

const renderHeader = async () => {
  render(
    <TabsHeader
      activeTab='a'
      isBusy={false}
      label='Settings tabs'
      onSelectTab={vi.fn()}
      tabs={tabs}
    />,
  );

  await act(async () => {});
};

type RenderStripArgs = {
  readonly scrollLeft?: number;
  readonly tabLeft?: number;
};

type ScrollStripArgs = {
  readonly position: { current: number };
  readonly to: number;
};

const headerWith = (activeTab: string) => (
  <TabsHeader
    activeTab={activeTab}
    isBusy={false}
    label='Settings tabs'
    onSelectTab={vi.fn()}
    tabs={tabs}
  />
);

const renderStrip = async ({ scrollLeft = 0, tabLeft }: RenderStripArgs) => {
  const position = stubViewport({
    clientWidth: 200,
    scrollLeft,
    scrollWidth: 600,
    ...(tabLeft !== undefined && { tabLeft }),
  });
  const { rerender } = render(headerWith('a'));

  await act(async () => {});

  return {
    pick: (activeTab: string) => {
      rerender(headerWith(activeTab));
    },
    position,
  };
};

const scrollStrip = async ({ position, to }: ScrollStripArgs) => {
  const viewport = screen.getByRole('tablist').parentElement;

  if (!viewport) throw new Error('The strip has no viewport.');

  position.current = to;
  fireEvent.scroll(viewport);

  await act(async () => {
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });
};

const rerenderScrolledAway = async (nextTabs: TabsHeaderProps['tabs']) => {
  const position = stubViewport({
    clientWidth: 200,
    scrollLeft: 300,
    scrollWidth: 600,
    tabLeft: VIEWPORT_LEFT - 300,
  });
  const header = (headerTabs: TabsHeaderProps['tabs']) => (
    <TabsHeader
      activeTab='a'
      isBusy={false}
      label='Settings tabs'
      onSelectTab={vi.fn()}
      tabs={headerTabs}
    />
  );
  const { rerender } = render(header(tabs));

  await act(async () => {});
  position.current = 300;
  rerender(header(nextTabs));

  return position;
};

describe('TabsHeader when the tabs do not fit', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('offers no scroll affordance while every tab fits', async () => {
    stubViewport({ clientWidth: 400, scrollWidth: 400 });
    await renderHeader();

    expect(screen.queryByTestId('tabs-scroll-start')).toBeNull();
    expect(screen.queryByTestId('tabs-scroll-end')).toBeNull();
  });

  it('offers only the forward affordance at the start of the strip', async () => {
    stubViewport({ clientWidth: 200, scrollWidth: 600 });
    await renderHeader();

    expect(screen.queryByTestId('tabs-scroll-start')).toBeNull();
    expect(screen.getByTestId('tabs-scroll-end')).not.toBeNull();
  });

  it('offers only the backward affordance at the end of the strip', async () => {
    stubViewport({ clientWidth: 200, scrollLeft: 400, scrollWidth: 600 });
    await renderHeader();

    expect(screen.getByTestId('tabs-scroll-start')).not.toBeNull();
    expect(screen.queryByTestId('tabs-scroll-end')).toBeNull();
  });

  it('offers both once the strip is scrolled part way', async () => {
    stubViewport({ clientWidth: 200, scrollLeft: 100, scrollWidth: 600 });
    await renderHeader();

    expect(screen.getByTestId('tabs-scroll-start')).not.toBeNull();
    expect(screen.getByTestId('tabs-scroll-end')).not.toBeNull();
  });

  it('brings the active tab back into view on mount', async () => {
    const position = stubViewport({
      clientWidth: 200,
      scrollLeft: 300,
      scrollWidth: 600,
      tabLeft: VIEWPORT_LEFT - 300,
    });

    await renderHeader();

    expect(position.current).toBe(0);
  });

  it('shows the tab again once the arrow has taken its room, and only once', async () => {
    const { position } = await renderStrip({ tabLeft: 1000 });

    expect(position.current).toBe(184);

    await scrollStrip({ position, to: 184 });

    expect(screen.getByTestId('tabs-scroll-start')).not.toBeNull();
    expect(position.current).toBe(184 + 184);

    await scrollStrip({ position, to: 0 });
    await scrollStrip({ position, to: 50 });

    expect(position.current).toBe(50);
  });

  it('leaves a strip scrolled by hand where the reader puts it', async () => {
    const { position } = await renderStrip({});

    await scrollStrip({ position, to: 50 });

    expect(screen.getByTestId('tabs-scroll-start')).not.toBeNull();
    expect(position.current).toBe(50);
  });

  it('waits for no arrow that is there already', async () => {
    const { pick } = await renderStrip({ scrollLeft: 100 });
    const position = stubViewport({
      clientWidth: 200,
      scrollLeft: 100,
      scrollWidth: 600,
      tabLeft: 1000,
    });

    pick('b');
    expect(position.current).toBe(284);

    await scrollStrip({ position, to: 0 });
    await scrollStrip({ position, to: 50 });

    expect(position.current).toBe(50);
  });

  it('moves the strip by most of a viewport in the direction clicked', async () => {
    const position = stubViewport({
      clientWidth: 200,
      scrollLeft: 100,
      scrollWidth: 600,
    });

    await renderHeader();

    fireEvent.click(screen.getByTestId('tabs-scroll-end'));
    expect(position.current).toBe(260);

    fireEvent.click(screen.getByTestId('tabs-scroll-start'));
    expect(position.current).toBe(100);
  });

  it('refuses the focus a press would otherwise move onto it', async () => {
    stubViewport({ clientWidth: 200, scrollLeft: 100, scrollWidth: 600 });
    await renderHeader();

    const button = screen.getByTestId('tabs-scroll-end');
    const wasHandled = fireEvent.mouseDown(button);

    expect(wasHandled).toBe(false);
    expect(document.activeElement).not.toBe(button);
  });

  it('brings the active tab back into view when a tab is inserted before it', async () => {
    const position = await rerenderScrolledAway([LEADING_TAB, ...tabs]);

    expect(position.current).toBe(0);
  });

  it('leaves the strip where it is when a tab is appended after the active one', async () => {
    const position = await rerenderScrolledAway([...tabs, LEADING_TAB]);

    expect(position.current).toBe(300);
  });

  it('shows the chosen tab each time a hidden strip gets its width', async () => {
    const callbacks: (() => void)[] = [];

    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          callbacks.push(callback);
        }

        disconnect() {}

        observe() {}
      },
    );
    const resize = (clientWidth: number) => {
      const position = stubViewport({
        clientWidth,
        scrollWidth: clientWidth * 3,
        tabLeft: 1000,
      });

      act(() => {
        for (const callback of callbacks) callback();
      });

      return position.current;
    };

    stubViewport({ clientWidth: 0, scrollWidth: 0 });
    await renderHeader();

    expect(resize(0)).toBe(0);
    expect(resize(200)).toBe(184);
    expect(resize(0)).toBe(0);
    expect(resize(200)).toBe(184);
    vi.unstubAllGlobals();
  });

  it('re-measures the overflow when the observed strip resizes', async () => {
    const observed: Element[] = [];
    const callbacks: (() => void)[] = [];

    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          callbacks.push(callback);
        }

        disconnect() {}

        observe(target: Element) {
          observed.push(target);
        }
      },
    );
    stubViewport({ clientWidth: 400, scrollWidth: 400 });
    await renderHeader();

    expect(screen.queryByTestId('tabs-scroll-end')).toBeNull();
    expect(observed).toContain(screen.getByRole('tablist'));

    stubViewport({ clientWidth: 200, scrollWidth: 600 });
    act(() => {
      for (const callback of callbacks) callback();
    });

    expect(screen.getByTestId('tabs-scroll-end')).not.toBeNull();
    vi.unstubAllGlobals();
  });
});
