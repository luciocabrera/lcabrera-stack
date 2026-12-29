// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { TableRowActionsListProps } from './TableRowActionsList.types';

import { styles } from '../TableRowActionsMenu.stylex';
import { TableRowActionsList } from './TableRowActionsList.component';

const PRINT = { id: 'print', label: 'Print', onSelect: vi.fn() };

const COPY = {
  disabledReason: 'Already copied',
  id: 'copy',
  label: 'Copy',
  onSelect: vi.fn(),
};

const renderList = (props: Partial<TableRowActionsListProps> = {}) =>
  render(
    <div>
      <TableRowActionsList
        actions={[PRINT, COPY]}
        closeMenu={vi.fn()}
        isPlaced
        {...props}
      />
    </div>,
  );

afterEach(cleanup);

describe('TableRowActionsList', () => {
  it('takes the focus only once the menu has its place', () => {
    renderList({ isPlaced: false });
    expect(document.activeElement).toBe(document.body);
    cleanup();

    renderList();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Print' }),
    );
  });

  it('gives a reason only to the action that has one', () => {
    renderList();
    const [first, second] = screen.getAllByRole('button');

    expect(first?.parentElement?.children).toHaveLength(1);
    expect(second?.parentElement?.textContent).toBe('CopyAlready copied');
  });

  it('keeps room for icons, and moves the reason beside them, once one has it', () => {
    renderList();
    const plain = screen.getByRole('button', { name: 'Print' }).children.length;
    const isBesideIcon = () =>
      hasStylexStyle({
        element: screen.getByText('Already copied'),
        style: styles.menuReasonBesideIcon,
      });

    expect(isBesideIcon()).toBe(false);
    cleanup();

    renderList({ actions: [{ ...PRINT, icon: <svg /> }, COPY] });
    expect(screen.getByRole('button', { name: 'Print' }).children).toHaveLength(
      plain + 1,
    );
    expect(isBesideIcon()).toBe(true);
  });

  it('keeps the page from scrolling on the keys it uses, and only on those', () => {
    renderList();
    const print = screen.getByRole('button', { name: 'Print' });

    expect(fireEvent.keyDown(print, { key: 'ArrowDown' })).toBe(false);
    expect(fireEvent.keyDown(print, { key: 'Tab' })).toBe(true);
  });
});
