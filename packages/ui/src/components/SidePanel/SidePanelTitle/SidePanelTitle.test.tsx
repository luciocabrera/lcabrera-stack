// @vitest-environment jsdom

import type { ReactElement } from 'react';

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { SidePanel } from '#ui/components/SidePanel/SidePanel.component';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import { SidePanelTitle } from './SidePanelTitle.component';
import { sidePanelTitleStyles } from './SidePanelTitle.stylex';

afterEach(cleanup);

const overrides = stylex.create({
  heading: {
    fontFamily: 'Georgia, serif',
    fontSize: '2.5rem',
    fontWeight: 300,
  },
});

const SOURCES = import.meta.glob<string>(
  '/src/components/SidePanel/SidePanelTitle/SidePanelTitle.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const read = await createStylexDeclarationReader(SOURCES);

const readHeading = () => {
  const heading = screen.getByRole('heading', { name: 'Panel Title' });

  return {
    attributes: heading
      .getAttributeNames()
      .toSorted((left, right) => left.localeCompare(right)),
    className: heading.className,
    declared: Object.fromEntries(
      ['display', 'font-size', 'font-weight'].map((property) => [
        property,
        read({ element: heading, property }),
      ]),
    ),
    hasOverride: hasStylexStyle({ element: heading, style: overrides.heading }),
  };
};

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

  it('applies customStylex last, over its own font size and weight', () => {
    render(
      <SidePanelTitle customStylex={overrides.heading}>
        Panel Title
      </SidePanelTitle>,
    );

    expect(readHeading()).toStrictEqual({
      attributes: ['class', 'data-testid'],
      className: stylex.props(sidePanelTitleStyles.title, overrides.heading)
        .className,
      declared: {
        display: 'flex',
        'font-size': undefined,
        'font-weight': undefined,
      },
      hasOverride: true,
    });
  });

  it('renders only its own title styles without customStylex', () => {
    render(<SidePanelTitle>Panel Title</SidePanelTitle>);

    const { declared, ...heading } = readHeading();

    expect(heading).toStrictEqual({
      attributes: ['class', 'data-testid'],
      className: stylex.props(sidePanelTitleStyles.title).className,
      hasOverride: false,
    });
    expect(declared['font-size']).toMatch(/^var\(/);
    expect(declared['font-weight']).toMatch(/^var\(/);
  });

  describe('inside a dialog', () => {
    const restoreDialogRef = { current: () => {} };

    beforeEach(() => {
      restoreDialogRef.current = mockDialogElement().restore;
    });

    afterEach(() => {
      cleanup();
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
