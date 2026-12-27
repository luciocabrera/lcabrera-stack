// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { TABLE_CELL_NEUTRAL_TONE } from '#ui/components/Table/cellRenderers/cellRenderers.constants';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { TableCellText } from './TableCellText.component';
import { TABLE_CELL_TEXT_RENDERER } from './TableCellText.constants';
import { styles } from './TableCellText.stylex';

afterEach(cleanup);

describe('TableCellText', () => {
  it('titles a string so a truncated value can still be read', () => {
    render(<TableCellText>a-long-skill-name</TableCellText>);

    expect(screen.getByText('a-long-skill-name').getAttribute('title')).toBe(
      'a-long-skill-name',
    );
  });

  it('styles monospace and bold apart from the regular span', () => {
    render(
      <>
        <TableCellText>plain</TableCellText>
        <TableCellText isMonospace weight='bold'>
          styled
        </TableCellText>
      </>,
    );

    for (const style of [styles.bold, styles.monospace])
      expect(
        ['styled', 'plain'].map((text) =>
          hasStylexStyle({ element: screen.getByText(text), style }),
        ),
      ).toStrictEqual([true, false]);
  });
});

describe('TABLE_CELL_TEXT_RENDERER', () => {
  it('draws the formatted value, not the raw one', () => {
    render(
      TABLE_CELL_TEXT_RENDERER.render({
        formatted: '3.8',
        locale: 'en-US',
        params: { monospace: false, weight: 'bold' },
        row: {},
        tone: () => TABLE_CELL_NEUTRAL_TONE,
        value: 3.84,
      }),
    );

    expect(screen.getByText('3.8')).toBeDefined();
  });
});
