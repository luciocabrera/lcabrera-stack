// @vitest-environment jsdom

import type { ReactElement } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { SidePanel } from '#ui/components/SidePanel/SidePanel.component';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import { SidePanelTitle } from './SidePanelTitle.component';

afterEach(cleanup);

const renderTitle = (title: ReactElement) => {
  const { unmount } = render(title);
  const heading = screen.getByTestId('side-panel-title');
  const rendered = {
    className: heading.className,
    level: screen.getByRole('heading', { name: 'Panel Title' }).tagName,
  };

  unmount();

  return rendered;
};

describe('SidePanelTitle', () => {
  it('renders children inside an h2', () => {
    render(<SidePanelTitle>Panel Title</SidePanelTitle>);

    const title = screen.getByTestId('side-panel-title');
    expect(title.tagName).toBe('H2');
    expect(title.textContent).toContain('Panel Title');
  });

  it('renders the heading level it is given, styled as the default', () => {
    const fallback = renderTitle(<SidePanelTitle>Panel Title</SidePanelTitle>);

    expect(fallback.className).not.toBe('');
    expect({
      fallback: fallback.level,
      first: renderTitle(
        <SidePanelTitle level={1}>Panel Title</SidePanelTitle>,
      ),
      sixth: renderTitle(
        <SidePanelTitle level={6}>Panel Title</SidePanelTitle>,
      ),
    }).toStrictEqual({
      fallback: 'H2',
      first: { className: fallback.className, level: 'H1' },
      sixth: { className: fallback.className, level: 'H6' },
    });
  });

  describe('inside a dialog', () => {
    const restoreDialogRef = { current: () => {} };

    beforeEach(() => {
      restoreDialogRef.current = mockDialogElement().restore;
    });

    afterEach(() => {
      restoreDialogRef.current();
    });

    it('names the dialog it titles at any level', () => {
      render(
        <SidePanel
          aria-labelledby='details-title'
          isOpen
          onClose={() => void 0}
        >
          <SidePanelTitle id='details-title' level={1}>
            Details
          </SidePanelTitle>
        </SidePanel>,
      );

      expect(
        screen.getByRole('heading', { level: 1, name: 'Details' }).id,
      ).toBe('details-title');
      expect(screen.getByRole('dialog', { name: 'Details' }).tagName).toBe(
        'DIALOG',
      );
    });
  });

  it('renders icon slot when provided', () => {
    render(
      <SidePanelTitle icon={<span data-testid='title-icon'>🔔</span>}>
        Panel Title
      </SidePanelTitle>,
    );

    expect(screen.getByTestId('title-icon')).not.toBeNull();
  });
});
