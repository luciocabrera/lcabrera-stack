// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { DraggableListMoveButton } from './DraggableListMoveButton.component';
import { styles } from './DraggableListMoveButton.stylex';

afterEach(cleanup);

describe('DraggableListMoveButton', () => {
  it.each([
    { arrow: 'M12 19V5', canMove: false, direction: 'up' },
    { arrow: 'M12 5v14', canMove: true, direction: 'down' },
  ] as const)(
    'draws the arrow $direction, and is dimmed unless it can move: $canMove',
    ({ arrow, canMove, direction }) => {
      render(
        <DraggableListMoveButton
          canMove={canMove}
          direction={direction}
          isBusy={false}
          itemId='city'
          label='City'
          onMove={vi.fn()}
        />,
      );

      const button = screen.getByRole('button');

      expect(button.querySelector('path')?.getAttribute('d')).toBe(arrow);
      expect(
        hasStylexStyle({ element: button, style: styles.buttonAtEdge }),
      ).toBe(!canMove);
    },
  );
});
