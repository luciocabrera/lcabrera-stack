// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableActiveFilterChipProps } from './TableActiveFilterChip.types';

import { TableActiveFilterChip } from './TableActiveFilterChip.component';
import { styles } from './TableActiveFilterChip.stylex';

const renderChip = (props: Partial<TableActiveFilterChipProps>) => {
  render(<TableActiveFilterChip kind='filter' text='Seats: 4' {...props} />);

  return screen.getByTitle('Seats: 4');
};

const signOf = (chip: Element) => chip.querySelector('path')?.getAttribute('d');

afterEach(cleanup);

describe('TableActiveFilterChip', () => {
  it.each([
    {
      expected: stylex.props(styles.chip).className,
      kind: 'a filter',
      props: { onRemove: vi.fn() },
    },
    {
      expected: stylex.props(styles.chip, styles.required).className,
      kind: 'a required filter',
      props: {},
    },
    {
      expected: stylex.props(styles.chip, styles.sort).className,
      kind: 'a sort',
      props: { kind: 'sort', onRemove: vi.fn() },
    },
  ] as const)('gives $kind its own look', ({ expected, props }) => {
    expect(renderChip(props).className).toBe(expected);
  });

  it.each([{ onRemove: vi.fn() }, {}])(
    'is out of reach only while it is hidden',
    (props) => {
      expect(renderChip(props).hasAttribute('inert')).toBe(false);
      cleanup();
      expect(
        renderChip({ ...props, isHidden: true }).hasAttribute('inert'),
      ).toBe(true);
    },
  );

  it('names and signs a chip that goes back, not one that removes', () => {
    const removing = renderChip({ onRemove: vi.fn() });
    expect(removing.getAttribute('aria-label')).toBe('Remove Seats: 4');
    const cross = signOf(removing);
    cleanup();

    render(
      <TableActiveFilterChip
        kind='sort'
        onRemove={vi.fn()}
        removeText='Sorted by Seats. Back'
        returnsToStart
        text='Sorted by Seats'
      />,
    );
    const back = screen.getByTitle('Sorted by Seats. Back');
    expect(back.getAttribute('aria-label')).toBe('Sorted by Seats. Back');
    expect(signOf(back)).not.toBe(cross);
  });
});
