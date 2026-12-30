// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { DraggableItem } from '../DraggableList.types';

import { DraggableListItem } from './DraggableListItem.component';
import { styles } from './DraggableListItem.stylex';
import { styles as buttonStyles } from './DraggableListMoveButton/DraggableListMoveButton.stylex';

afterEach(cleanup);

type HasStyleArgs = {
  readonly element: Element;
  readonly style: stylex.StyleXStyles;
};

const item: DraggableItem = { content: <span>Row</span>, id: 'row-1' };

const hasStyle = ({ element, style }: HasStyleArgs) =>
  (stylex.props(style).className ?? '')
    .split(' ')
    .every((name) => element.classList.contains(name));

const renderItem = (
  overrides: Partial<Parameters<typeof DraggableListItem>[0]> = {},
) =>
  render(
    <ul>
      <DraggableListItem
        canMoveDown
        canMoveUp
        dragItemId={{ current: undefined }}
        isBusy={false}
        item={item}
        onDragEnd={() => void 0}
        onDragEnter={() => void 0}
        onDragStart={() => void 0}
        onMove={() => void 0}
        {...overrides}
      />
    </ul>,
  );

describe('DraggableListItem', () => {
  it('renders the item content with a drag handle', () => {
    renderItem();

    expect(screen.getByText('Row')).not.toBeNull();
    expect(screen.getByTestId('drag-handle')).not.toBeNull();
    expect(screen.getByRole('listitem').getAttribute('draggable')).toBe('true');
  });

  it('forwards drag start/enter with the item id', () => {
    const onDragEnter = vi.fn();
    const onDragStart = vi.fn();

    renderItem({ onDragEnter, onDragStart });

    const li = screen.getByRole('listitem');
    fireEvent.dragStart(li);
    fireEvent.dragEnter(li);

    expect(onDragStart).toHaveBeenCalledWith('row-1');
    expect(onDragEnter).toHaveBeenCalledWith('row-1');
  });

  it('disables dragging for non-draggable items', () => {
    const onDragStart = vi.fn();

    renderItem({
      item: { ...item, isDraggable: false },
      onDragStart,
    });

    const li = screen.getByRole('listitem');
    expect(li.getAttribute('draggable')).toBe('false');
    fireEvent.dragStart(li);
    expect(onDragStart).not.toHaveBeenCalled();
    expect(screen.queryByTestId('drag-handle')).toBeNull();
  });

  it('disables dragging and shows the shimmer overlay when busy', () => {
    renderItem({ isBusy: true });

    expect(screen.getByRole('listitem').getAttribute('draggable')).toBe(
      'false',
    );
  });

  it('has no move buttons without a label', () => {
    renderItem();

    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('moves the item up and down with buttons named after it', () => {
    const onMove = vi.fn();

    renderItem({ item: { ...item, label: 'City' }, onMove });
    fireEvent.click(screen.getByRole('button', { name: 'Move City up' }));
    fireEvent.click(screen.getByRole('button', { name: 'Move City down' }));

    expect(onMove.mock.calls).toEqual([
      [{ direction: 'up', id: 'row-1' }],
      [{ direction: 'down', id: 'row-1' }],
    ]);
  });

  it.each([
    { direction: 'up', isBlocked: { canMoveUp: false }, other: 'down' },
    { direction: 'down', isBlocked: { canMoveDown: false }, other: 'up' },
  ])(
    'keeps the $direction button in reach but idle when the item cannot go there',
    ({ direction, isBlocked, other }) => {
      const onMove = vi.fn();

      renderItem({ item: { ...item, label: 'City' }, onMove, ...isBlocked });

      const button = screen.getByRole('button', {
        name: `Move City ${direction}`,
      });
      fireEvent.click(button);

      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.hasAttribute('disabled')).toBe(false);
      expect(onMove).not.toHaveBeenCalled();
      expect(
        screen
          .getByRole('button', { name: `Move City ${other}` })
          .getAttribute('aria-disabled'),
      ).toBe('false');
    },
  );

  it('has no move buttons on an item that stays in place', () => {
    renderItem({ item: { ...item, isDraggable: false, label: 'City' } });

    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('does not move while busy', () => {
    const onMove = vi.fn();

    renderItem({ isBusy: true, item: { ...item, label: 'City' }, onMove });
    fireEvent.click(screen.getByRole('button', { name: 'Move City up' }));

    expect(onMove).not.toHaveBeenCalled();
  });

  it.each([
    { isExpected: true, label: 'City' },
    { isExpected: false, label: undefined },
  ])(
    'makes room for the move buttons is $isExpected with the label $label',
    ({ isExpected, label }) => {
      renderItem({ item: { ...item, label } });

      expect(
        hasStyle({
          element: screen.getByRole('listitem'),
          style: styles.itemWithMoveButtons,
        }),
      ).toBe(isExpected);
    },
  );

  it('draws an arrow each way, and dims the one that cannot be used', () => {
    renderItem({ canMoveUp: false, item: { ...item, label: 'City' } });

    const [up, down] = screen.getAllByRole('button');
    const isDimmed = [up, down].map((element) =>
      hasStyle({
        element: element as HTMLElement,
        style: buttonStyles.buttonAtEdge,
      }),
    );

    expect(up?.querySelector('path')?.getAttribute('d')).toBe('M12 19V5');
    expect(down?.querySelector('path')?.getAttribute('d')).toBe('M12 5v14');
    expect(isDimmed).toStrictEqual([true, false]);
  });
});
