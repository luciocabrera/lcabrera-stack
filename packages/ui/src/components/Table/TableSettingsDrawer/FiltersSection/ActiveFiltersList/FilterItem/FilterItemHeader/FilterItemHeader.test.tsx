// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { FilterItemHeader } from './FilterItemHeader.component';

const { isFilterValidMock } = vi.hoisted(() => ({
  isFilterValidMock: vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetDeclaredColumn: () => ({ key: 'price', label: 'Price' }),
}));
vi.mock('#ui/components/Table/contexts/TableConfig/meta/actions', () => ({
  useSetTableSettingsExpandedFilters: () => vi.fn(),
}));
vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableSettingsExpandedFilters: () => [],
}));
vi.mock('../../../../TableDrawerContext/selectors', () => ({
  useGetColumnFilters: () => ({}),
}));
vi.mock('../../../utils/isFilterValid.util', () => ({
  isFilterValid: isFilterValidMock,
}));
vi.mock('../useRemoveFilterItem.hook', () => ({
  useRemoveFilterItem: () => vi.fn(),
}));

afterEach(cleanup);

describe('FilterItemHeader', () => {
  it.each([
    { isValid: false, text: '▶Price ⚠️ Invalid' },
    { isValid: true, text: '▶Price' },
  ])('reads "$text" when its validity is $isValid', ({ isValid, text }) => {
    isFilterValidMock.mockReturnValue(isValid);
    render(<FilterItemHeader columnKey='price' isBusy={false} />);

    expect(screen.getAllByRole('button')[0]?.textContent).toBe(text);
  });
});
