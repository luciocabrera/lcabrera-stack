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
});
