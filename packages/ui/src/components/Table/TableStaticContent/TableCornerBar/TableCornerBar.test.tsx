// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type { TableFeatures } from '../../Table.types';

import { Table } from '../../Table.component';
import { styles } from './TableCornerBar.stylex';

const COLUMNS = [
  { dataType: 'string', key: 'reference', label: 'Reference' },
] as const;

const renderBar = (features?: TableFeatures) => {
  render(
    <Table
      columns={COLUMNS}
      compactLayout='cards'
      features={features}
      layout='static'
      response={[{ reference: 'A-1' }]}
      title='Orders'
      viewSwitchKey='orders'
    />,
  );

  const bar = screen.getByTestId('table-corner-bar');

  return {
    hidesWithoutSort: hasStylexStyle({
      element: bar,
      style: styles.onlySortOnPhone,
    }),
    isSortEmpty: bar.querySelector(':scope > :first-child:empty') !== null,
  };
};

beforeEach(() => {
  stubPopoverAndDialog();
  stubResizeObserver();
});

afterEach(cleanup);

describe('TableCornerBar', () => {
  it('may go on a phone when it has no sort', () => {
    expect(renderBar()).toStrictEqual({
      hidesWithoutSort: true,
      isSortEmpty: true,
    });
  });

  it('stays for its sort', () => {
    expect(renderBar({ columnMenu: true })).toMatchObject({
      isSortEmpty: false,
    });
  });

  it('stays for a settings button that shows on a phone', () => {
    expect(renderBar({ settings: true })).toMatchObject({
      hidesWithoutSort: false,
    });
  });
});
