// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  TableFeatures,
  TableLayoutMode,
} from '#ui/components/Table/Table.types';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { resolveTablePresentation } from '#ui/components/Table/utils/resolveTablePresentation.util';

vi.mock('../../TableDrawerContext/actions', () => ({
  useSetTableChoices: () => vi.fn<() => void>(),
}));

vi.mock('../../TableDrawerContext/selectors', () => ({
  useGetDraftSortSignsShown: () => false,
  useGetDraftView: () => 'table',
}));

vi.mock('./QuickActionsSection/QuickActionsSection.component', () => ({
  QuickActionsSection: () => 'quick actions',
}));

vi.mock(
  '#ui/components/Table/ResetColumnWidthsButton/ResetColumnWidthsButton.component',
  () => ({
    ResetColumnWidthsButton: () => <button type='button'>Reset</button>,
  }),
);

import { TableChoicesSection } from './TableChoicesSection.component';

type ResetCase = {
  readonly count: number;
  readonly features: TableFeatures;
  readonly layout: TableLayoutMode;
};

afterEach(cleanup);

describe('TableChoicesSection', () => {
  it.each<ResetCase>([
    { count: 1, features: { resize: true }, layout: 'static' },
    { count: 0, features: {}, layout: 'static' },
    { count: 0, features: { resize: true }, layout: 'virtual' },
    {
      count: 0,
      features: { columnMenu: true, resize: true },
      layout: 'static',
    },
    { count: 0, features: { resize: true, settings: true }, layout: 'static' },
  ])(
    'offers $count resets of the widths in the $layout layout with $features',
    ({ count, features, layout }) => {
      render(
        <TablePresentationContext
          value={resolveTablePresentation({
            features: {
              columnMenu: false,
              resize: false,
              settings: false,
              ...features,
            },
            layout,
          })}
        >
          <TableChoicesSection isBusy={false} />
        </TablePresentationContext>,
      );

      expect(screen.queryAllByRole('button', { name: 'Reset' })).toHaveLength(
        count,
      );
    },
  );
});
