// @vitest-environment jsdom

import type { ReactNode } from 'react';

import * as stylex from '@stylexjs/stylex';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { styles as infoBoxStyles } from '#ui/components/InfoBox/InfoBox.stylex';
import { SavedNotice } from '#ui/components/SavedNotice';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

type WrapperProps = { readonly children: ReactNode };

const Wrapper = ({ children }: WrapperProps) => (
  <MemoryRouter>{children}</MemoryRouter>
);

const customStyles = stylex.create({
  wide: { width: '40rem' },
});

const renderNotice = (notice: ReactNode) =>
  render(notice, { wrapper: Wrapper });

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('SavedNotice', () => {
  it('announces the translated message as a status, in the success tone', () => {
    renderNotice(<SavedNotice />);

    const region = screen.getByRole('status');

    expect(region.textContent).toBe('Saved.');
    expect(
      hasStylexStyle({ element: region, style: infoBoxStyles.tone.success }),
    ).toBe(true);
  });

  it('renders no link without an href', () => {
    renderNotice(<SavedNotice />);

    expect(screen.queryByRole('link')).toBeNull();
  });

  it('links to the href in a new tab, with the translated label and the hint', () => {
    renderNotice(<SavedNotice href='/result' />);

    const link = screen.getByRole('link');

    expect(link.getAttribute('href')).toBe('/result');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.textContent).toBe('See the result (opens in a new tab)');
  });

  it('reads the message and the link label from the translations', () => {
    render(
      <MemoryRouter>
        <TranslationsProvider
          translations={{ savedNotice: { link: 'Open it', message: 'Done.' } }}
        >
          <SavedNotice href='/result' />
        </TranslationsProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('status').textContent).toContain('Done.');
    expect(screen.getByRole('link').textContent).toContain('Open it');
  });

  it('lets props replace the message and the link label', () => {
    renderNotice(
      <SavedNotice href='/result' linkLabel='View it' message='Stored.' />,
    );

    expect(screen.getByRole('status').textContent).toContain('Stored.');
    expect(screen.getByRole('link').textContent).toContain('View it');
  });

  it('draws the tone it is given and no success fill', () => {
    renderNotice(<SavedNotice tone='warning' />);

    const region = screen.getByRole('status');

    expect(
      hasStylexStyle({ element: region, style: infoBoxStyles.tone.warning }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: region, style: infoBoxStyles.tone.success }),
    ).toBe(false);
  });

  it('renders the actions slot inside the region', () => {
    renderNotice(<SavedNotice actions={<button type='button'>Undo</button>} />);

    expect(
      screen.getByRole('status').contains(screen.getByRole('button')),
    ).toBe(true);
  });

  it('applies a customStylex override to the region', () => {
    renderNotice(<SavedNotice customStylex={customStyles.wide} />);

    expect(
      hasStylexStyle({
        element: screen.getByRole('status'),
        style: customStyles.wide,
      }),
    ).toBe(true);
  });

  it('stays when auto-dismiss is off', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();

    renderNotice(<SavedNotice dismissAfterMs={10} onDismiss={onDismiss} />);
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(screen.getByRole('status').textContent).toBe('Saved.');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it.each([
    { dismissAfterMs: undefined, duration: 5000 },
    { dismissAfterMs: 1200, duration: 1200 },
  ])(
    'leaves $duration ms after it appears when auto-dismiss is on',
    ({ dismissAfterMs, duration }) => {
      vi.useFakeTimers();
      const onDismiss = vi.fn();

      renderNotice(
        <SavedNotice
          dismissAfterMs={dismissAfterMs}
          onDismiss={onDismiss}
          shouldAutoDismiss
        />,
      );
      act(() => {
        vi.advanceTimersByTime(duration - 1);
      });

      expect(screen.getByRole('status').textContent).toBe('Saved.');
      expect(onDismiss).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(1);
      });

      expect(screen.queryByRole('status')).toBeNull();
      expect(onDismiss).toHaveBeenCalledOnce();
    },
  );

  it('does not take focus when it appears or when it leaves', () => {
    vi.useFakeTimers();
    render(
      <MemoryRouter>
        <button type='button'>Save</button>
      </MemoryRouter>,
    );
    const saveButton = screen.getByRole('button', { name: 'Save' });

    saveButton.focus();
    renderNotice(
      <SavedNotice dismissAfterMs={100} href='/result' shouldAutoDismiss />,
    );

    expect(document.activeElement).toBe(saveButton);
    expect(screen.getByRole('status').hasAttribute('tabindex')).toBe(false);

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(document.activeElement).toBe(saveButton);
  });

  it('stays while focus is inside it and keeps the focus there', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();

    renderNotice(
      <SavedNotice
        dismissAfterMs={100}
        href='/result'
        onDismiss={onDismiss}
        shouldAutoDismiss
      />,
    );
    const link = screen.getByRole('link');

    act(() => {
      link.focus();
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByRole('status').contains(link)).toBe(true);
    expect(document.activeElement).toBe(link);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('counts the full duration again once focus leaves it', () => {
    vi.useFakeTimers();

    renderNotice(
      <SavedNotice dismissAfterMs={100} href='/result' shouldAutoDismiss />,
    );
    const link = screen.getByRole('link');

    act(() => {
      vi.advanceTimersByTime(90);
      link.focus();
    });
    act(() => {
      vi.advanceTimersByTime(1000);
      link.blur();
    });
    act(() => {
      vi.advanceTimersByTime(99);
    });

    expect(screen.getByRole('status').textContent).toContain('Saved.');

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('stays paused while focus moves between two controls inside it', () => {
    vi.useFakeTimers();

    renderNotice(
      <SavedNotice
        actions={<button type='button'>Undo</button>}
        dismissAfterMs={100}
        href='/result'
        shouldAutoDismiss
      />,
    );
    const link = screen.getByRole('link');
    const undo = screen.getByRole('button', { name: 'Undo' });

    fireEvent.focus(link);
    fireEvent.blur(link, { relatedTarget: undo });
    fireEvent.focus(undo);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByRole('status').contains(undo)).toBe(true);
  });

  it('stays while the pointer is over it and counts the full duration again once it leaves', () => {
    vi.useFakeTimers();

    renderNotice(<SavedNotice dismissAfterMs={100} shouldAutoDismiss />);
    const region = screen.getByRole('status');

    act(() => {
      vi.advanceTimersByTime(90);
    });
    fireEvent.pointerEnter(region);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByRole('status')).toBe(region);

    fireEvent.pointerLeave(region);
    act(() => {
      vi.advanceTimersByTime(99);
    });

    expect(screen.getByRole('status')).toBe(region);

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('does not dismiss after it is unmounted', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();

    const { unmount } = renderNotice(
      <SavedNotice
        dismissAfterMs={100}
        onDismiss={onDismiss}
        shouldAutoDismiss
      />,
    );

    unmount();
    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(onDismiss).not.toHaveBeenCalled();
  });

  it.each([
    {
      change: 'a new duration',
      nextProps: { dismissAfterMs: 200, shouldAutoDismiss: true },
    },
    {
      change: 'auto-dismiss turned off and on again',
      nextProps: { dismissAfterMs: 100, shouldAutoDismiss: false },
    },
  ])(
    'calls onDismiss once when $change arrives after it dismissed',
    ({ nextProps }) => {
      vi.useFakeTimers();
      const onDismiss = vi.fn();

      const { rerender } = renderNotice(
        <SavedNotice
          dismissAfterMs={100}
          onDismiss={onDismiss}
          shouldAutoDismiss
        />,
      );
      act(() => {
        vi.advanceTimersByTime(100);
      });
      rerender(<SavedNotice onDismiss={onDismiss} {...nextProps} />);
      rerender(
        <SavedNotice
          dismissAfterMs={nextProps.dismissAfterMs}
          onDismiss={onDismiss}
          shouldAutoDismiss
        />,
      );
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(onDismiss).toHaveBeenCalledOnce();
      expect(screen.queryByRole('status')).toBeNull();
    },
  );
});
