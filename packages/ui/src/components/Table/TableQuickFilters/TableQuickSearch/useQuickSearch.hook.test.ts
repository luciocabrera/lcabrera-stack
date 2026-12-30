// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { useQuickSearch } from './useQuickSearch.hook';

const { onWrite, setColumnFilter, table } = vi.hoisted(() => ({
  onWrite: vi.fn(),
  setColumnFilter: vi.fn(),
  table: {
    filter: undefined as ColumnFilter | undefined,
    isLoading: false,
  },
}));

vi.mock('../../contexts/TableConfig/columns/actions', () => ({
  useSetColumnFilter: () => setColumnFilter,
}));
vi.mock('../../contexts/TableConfig/columns/selectors', () => ({
  useGetColumnFilter: () => table.filter,
}));
vi.mock('../../contexts/TableConfig/useTableConfigContextValue.hook', () => ({
  useTableConfigContextValue: () => ({
    columnsStore: { get: () => ({ columnFilters: { name: table.filter } }) },
  }),
}));
vi.mock('../../contexts/TableData/data/selectors', () => ({
  useGetTableIsLoading: () => table.isLoading,
}));

const applyFilter = (value: string) => {
  table.filter =
    value === '' ? undefined : { operator: 'contains', type: 'text', value };
};

const renderSubject = () => {
  const { rerender, result, unmount } = renderHook(() =>
    useQuickSearch({ columnKey: 'name', controlId: 'search', onWrite }),
  );

  return {
    act: (run: (search: ReturnType<typeof useQuickSearch>) => void) => {
      act(() => {
        run(result.current);
      });
    },
    read: () => {
      rerender();

      return result.current.text;
    },
    result,
    unmount,
  };
};

const endPause = () => {
  act(() => {
    vi.advanceTimersByTime(300);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  onWrite.mockReset();
  setColumnFilter.mockReset();
  setColumnFilter.mockImplementation(
    ({ filter }: { readonly filter?: ColumnFilter }) => {
      table.filter = filter;
      table.isLoading = true;
    },
  );
  table.isLoading = false;
  applyFilter('');
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('useQuickSearch', () => {
  it('keeps the newest text while an overtaken search passes through the table', () => {
    const subject = renderSubject();

    subject.act(({ search }) => {
      search('an');
    });
    subject.act(({ search }) => {
      search('ana');
    });
    applyFilter('an');
    expect(subject.read()).toBe('ana');

    applyFilter('ana');
    table.isLoading = false;
    expect(subject.read()).toBe('ana');
  });

  it('follows the table back to an earlier text once its own search has loaded', () => {
    const subject = renderSubject();

    subject.act(({ search }) => {
      search('an');
    });
    subject.act(({ search }) => {
      search('ana ');
    });
    table.isLoading = false;
    expect(subject.read()).toBe('ana ');

    applyFilter('an');
    expect(subject.read()).toBe('an');
  });

  it('sends once when Enter comes before the pause ends', () => {
    const subject = renderSubject();

    subject.act(({ change }) => {
      change('ana');
    });
    subject.act(({ search }) => {
      search('ana maria');
    });
    endPause();

    expect(setColumnFilter).toHaveBeenCalledOnce();
  });

  it('sends nothing when the box is emptied before the pause ends', () => {
    const subject = renderSubject();

    subject.act(({ change }) => {
      change('ana');
    });
    subject.act(({ search }) => {
      search('');
    });
    endPause();

    expect(setColumnFilter).not.toHaveBeenCalled();
    expect(subject.read()).toBe('');
  });

  it('sends nothing for a text that is already the filter', () => {
    applyFilter('ana');
    const subject = renderSubject();

    subject.act(({ search }) => {
      search(' ana ');
    });

    expect(setColumnFilter).not.toHaveBeenCalled();
    expect(onWrite).not.toHaveBeenCalled();
  });

  it('drops the typed text when the filter changes elsewhere during the pause', () => {
    const subject = renderSubject();

    subject.act(({ change }) => {
      change('ana');
    });
    applyFilter('bruno');
    endPause();

    expect(setColumnFilter).not.toHaveBeenCalled();
    expect(subject.read()).toBe('bruno');
  });

  it('does not bring a dropped text back when the filter returns to the earlier one', () => {
    applyFilter('ana');
    const subject = renderSubject();

    subject.act(({ change }) => {
      change('anabel');
    });
    applyFilter('bruno');
    expect(subject.read()).toBe('bruno');

    applyFilter('ana');
    expect(subject.read()).toBe('ana');
  });

  it('sends nothing after the box is gone', () => {
    const subject = renderSubject();

    subject.act(({ change }) => {
      change('ana');
    });
    subject.unmount();
    endPause();

    expect(setColumnFilter).not.toHaveBeenCalled();
  });
});
