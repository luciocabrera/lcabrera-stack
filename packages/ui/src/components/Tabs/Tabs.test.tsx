// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { Tabs } from './Tabs.component';
import { focusedTab, TABS_FIXTURE as tabs } from './Tabs.fixtures';

const layout = stylex.create({
  gutter: { scrollbarGutter: 'stable both-edges' },
  height: { height: '100%' },
  inset: { paddingInline: spacing.sm },
  scroll: { overflow: 'auto' },
});

const layoutStyles = Object.entries(layout);

const layoutOf = (element: Element | null | undefined) => {
  if (!element) throw new Error('The element is not rendered.');

  return layoutStyles
    .filter(([, style]) => hasStylexStyle({ element, style }))
    .map(([name]) => name);
};

const renderLayout = (shouldFillHeight?: boolean) => {
  const { container } = render(
    <Tabs
      shouldFillHeight={shouldFillHeight}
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
  const flush = container.querySelector('#tabpanel-flush');

  return {
    flush: layoutOf(flush),
    padded: layoutOf(container.querySelector('#tabpanel-padded')),
    root: layoutOf(container.firstElementChild),
    scroller: layoutOf(flush?.parentElement),
  };
};

afterEach(() => {
  cleanup();
});

describe('Tabs', () => {
  it('renders all tab buttons', () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByRole('tab', { name: 'Tab A' })).not.toBeNull();
    expect(screen.getByRole('tab', { name: 'Tab B' })).not.toBeNull();
    expect(screen.getByRole('tab', { name: 'Tab C' })).not.toBeNull();
  });

  it('selects the first tab by default', () => {
    render(<Tabs tabs={tabs} />);
    const tabA = screen.getByRole('tab', { name: 'Tab A' });
    expect(tabA.getAttribute('aria-selected')).toBe('true');
  });

  it('selects the specified defaultSelectedTab', () => {
    render(<Tabs defaultSelectedTab='b' tabs={tabs} />);
    const tabB = screen.getByRole('tab', { name: 'Tab B' });
    expect(tabB.getAttribute('aria-selected')).toBe('true');
  });

  it('switches to clicked tab', () => {
    render(<Tabs tabs={tabs} />);
    const tabB = screen.getByRole('tab', { name: 'Tab B' });
    fireEvent.click(tabB);
    expect(tabB.getAttribute('aria-selected')).toBe('true');
    const tabA = screen.getByRole('tab', { name: 'Tab A' });
    expect(tabA.getAttribute('aria-selected')).toBe('false');
  });

  it('navigates to next tab with ArrowRight key', () => {
    render(<Tabs tabs={tabs} />);
    fireEvent.keyDown(focusedTab(), { key: 'ArrowRight' });
    const tabB = screen.getByRole('tab', { name: 'Tab B' });
    expect(tabB.getAttribute('aria-selected')).toBe('true');
  });

  it.each([
    { expected: 'Tab A', from: 'b', key: 'ArrowLeft' },
    { expected: 'Tab A', from: 'c', key: 'Home' },
  ])('moves selection to $expected on $key', ({ expected, from, key }) => {
    render(<Tabs defaultSelectedTab={from} tabs={tabs} />);

    fireEvent.keyDown(focusedTab(), { key });

    expect(
      screen.getByRole('tab', { name: expected }).getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('navigates to last tab with End key', () => {
    render(<Tabs tabs={tabs} />);
    fireEvent.keyDown(focusedTab(), { key: 'End' });
    const tabC = screen.getByRole('tab', { name: 'Tab C' });
    expect(tabC.getAttribute('aria-selected')).toBe('true');
  });

  it('wraps around from last tab to first with ArrowRight', () => {
    render(<Tabs defaultSelectedTab='c' tabs={tabs} />);
    fireEvent.keyDown(focusedTab(), { key: 'ArrowRight' });
    const tabA = screen.getByRole('tab', { name: 'Tab A' });
    expect(tabA.getAttribute('aria-selected')).toBe('true');
  });

  it('uses selectedTab when controlled', () => {
    render(<Tabs selectedTab='c' tabs={tabs} />);
    const tabC = screen.getByRole('tab', { name: 'Tab C' });
    expect(tabC.getAttribute('aria-selected')).toBe('true');
  });

  it('falls back to first tab when controlled selectedTab is missing', () => {
    render(<Tabs selectedTab='missing-tab' tabs={tabs} />);

    const tabA = screen.getByRole('tab', { name: 'Tab A' });
    const tabB = screen.getByRole('tab', { name: 'Tab B' });

    expect(tabA.getAttribute('aria-selected')).toBe('true');
    expect(tabA.getAttribute('tabIndex')).toBe('0');
    expect(tabB.getAttribute('aria-selected')).toBe('false');
  });

  it('calls onSelectTab when selecting a tab in controlled mode', () => {
    let lastSelectedTab = '';

    render(
      <Tabs
        onSelectTab={(tabKey) => {
          lastSelectedTab = tabKey;
        }}
        selectedTab='a'
        tabs={tabs}
      />,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Tab B' }));
    expect(lastSelectedTab).toBe('b');
  });
});

describe('Tabs that change after the first render', () => {
  it('keeps no choice of its own while selectedTab is set', () => {
    const { rerender } = render(<Tabs selectedTab='a' tabs={tabs} />);

    fireEvent.click(screen.getByRole('tab', { name: 'Tab B' }));
    rerender(<Tabs tabs={tabs} />);

    expect(focusedTab().textContent).toBe('Tab A');
  });

  it('keeps the first tab open when another is put before it', () => {
    const { rerender } = render(<Tabs tabs={tabs} />);

    rerender(
      <Tabs
        tabs={[{ children: 'Content Z', header: 'Tab Z', key: 'z' }, ...tabs]}
      />,
    );

    expect(focusedTab().textContent).toBe('Tab A');
  });

  it('calls nothing and stays on its tab while busy', () => {
    const onSelectTab = vi.fn();

    render(<Tabs isBusy onSelectTab={onSelectTab} tabs={tabs} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Tab B' }));
    fireEvent.keyDown(focusedTab(), { key: 'ArrowRight' });

    expect(onSelectTab).not.toHaveBeenCalled();
    expect(focusedTab().textContent).toBe('Tab A');
  });
});

describe('Tabs label', () => {
  it('names an unlabelled strip as sections, not as settings', () => {
    render(<Tabs tabs={tabs} />);

    expect(screen.getByRole('tablist').getAttribute('aria-label')).toBe(
      'Sections',
    );
  });

  it('names the strip with the label it is given', () => {
    render(<Tabs label='Client details' tabs={tabs} />);

    expect(screen.getByRole('tablist').getAttribute('aria-label')).toBe(
      'Client details',
    );
  });

  it('names an unlabelled strip in the language of its provider', () => {
    render(
      <TranslationsProvider
        translations={{ common: { sections: 'Secciones' } }}
      >
        <Tabs tabs={tabs} />
      </TranslationsProvider>,
    );

    expect(screen.getByRole('tablist').getAttribute('aria-label')).toBe(
      'Secciones',
    );
  });
});

describe('Tabs height', () => {
  it('compares with references of one class each', () => {
    expect(
      layoutStyles.map(
        ([, style]) => stylex.props(style).className?.split(' ').length,
      ),
    ).toStrictEqual([1, 1, 1, 1]);
  });

  it.each([undefined, true])(
    'fills the parent and scrolls inside when shouldFillHeight is %s',
    (shouldFillHeight) => {
      expect(renderLayout(shouldFillHeight)).toStrictEqual({
        flush: ['height'],
        padded: ['height', 'inset'],
        root: ['height'],
        scroller: ['gutter', 'scroll'],
      });
    },
  );

  it('has no fixed height, scroll area or gutter when shouldFillHeight is off, and leaves the inset to hasPadding', () => {
    expect(renderLayout(false)).toStrictEqual({
      flush: ['height'],
      padded: ['height', 'inset'],
      root: [],
      scroller: [],
    });
  });
});
