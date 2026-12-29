// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { TableRowActionButtonProps } from './TableRowActionButton.types';

import { styles } from '../TableRowActionsMenu.stylex';
import { TableRowActionButton } from './TableRowActionButton.component';

const PRINT = { id: 'print', label: 'Print', onSelect: vi.fn() };

const renderButton = (props: Partial<TableRowActionButtonProps> = {}) => {
  const element = (
    <TableRowActionButton
      action={PRINT}
      isLoadingState={false}
      rowLabel='Oak'
      {...props}
    />
  );

  return render(
    <RouterProvider router={createMemoryRouter([{ element, path: '/' }])} />,
  );
};

afterEach(cleanup);

describe('TableRowActionButton', () => {
  it('has no reason and no tooltip while the action can be used', () => {
    renderButton();

    expect(screen.queryByRole('tooltip', { hidden: true })).toBeNull();
    expect(document.querySelector('[data-row-action]')?.children).toHaveLength(
      1,
    );
    expect(
      screen.getByRole('button').getAttribute('aria-describedby'),
    ).toBeNull();
  });

  it('gives the reason in a tooltip and beside the button', () => {
    renderButton({ action: { ...PRINT, disabledReason: 'Archived' } });

    expect(screen.getByRole('tooltip', { hidden: true }).textContent).toBe(
      'Archived',
    );
    expect(
      screen.getByRole('button', { description: 'Archived' }),
    ).toBeDefined();
  });

  it.each([
    { isFitting: true, layout: 'static' },
    { isFitting: false, layout: 'virtual' },
  ] as const)(
    'keeps its whole label in the $layout layout: $isFitting',
    ({ isFitting, layout }) => {
      renderButton({ layout });

      expect(
        hasStylexStyle({
          element: screen.getByRole('button'),
          style: styles.singleFitsText,
        }),
      ).toBe(isFitting);
    },
  );

  it('is no link while the table loads', () => {
    renderButton({
      action: { id: 'open', label: 'Open', to: '/7' },
      isLoadingState: true,
    });

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('button').hasAttribute('disabled')).toBe(true);
  });
});
