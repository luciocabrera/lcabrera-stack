// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const {
  mockColumns,
  mockRenderedColumnKeys,
  mockReorderColumns,
  mockToggleColumnPin,
  mockToggleColumnVisibility,
  mockUseGetGroupingKeys,
} = vi.hoisted(() => ({
  mockColumns: [
    { key: 'id', label: 'ID' },
    { isStatic: true, key: 'name', label: 'Name' },
    { key: 'skip', label: 'Skip', render: () => 'cell' },
  ],
  mockRenderedColumnKeys: ['id'] as string[],
  mockReorderColumns: vi.fn(),
  mockToggleColumnPin: vi.fn(),
  mockToggleColumnVisibility: vi.fn(),
  mockUseGetGroupingKeys: vi.fn<() => readonly string[]>(),
}));

vi.mock('#ui/components/DraggableList', () => ({
  DraggableList: ({
    items,
    onOrderChange,
  }: {
    readonly items: Array<{
      readonly content: ReactNode;
      readonly id: string;
      readonly isDraggable: boolean;
    }>;
    readonly onOrderChange: (ids: readonly string[]) => void;
  }) => (
    <div>
      <button
        onClick={() => {
          onOrderChange(items.map((item) => item.id).toReversed());
        }}
        type='button'
      >
        Reorder
      </button>
      {items.map((item) => (
        <div
          data-draggable={String(item.isDraggable)}
          data-testid={`item-${item.id}`}
          key={item.id}
        >
          {item.content}
        </div>
      ))}
    </div>
  ),
}));

vi.mock('#ui/components/Icons', () => ({
  LockIcon: () => <span data-testid='lock-icon'>lock</span>,
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumns.hook',
  () => ({
    useGetColumns: () => mockColumns,
  }),
);

vi.mock(
  '#ui/components/Table/contexts/TableConfig/meta/selectors/useGetTableLocale.hook',
  () => ({ useGetTableLocale: () => 'en-US' }),
);

vi.mock(
  '#ui/components/Table/TableSettingsDrawer/TableDrawerContext/selectors',
  () => ({
    useGetColumnOrder: () => ['name', 'id'],
    useGetColumnPinning: () => ({ left: ['id'], right: [] }),
    useGetGroupingKeys: mockUseGetGroupingKeys,
  }),
);

vi.mock('../hooks', () => ({
  useGetRenderedColumnKeys: () => mockRenderedColumnKeys,
}));

vi.mock('#ui/components/ToggleSwitch', async () => {
  const { MockToggleSwitch } =
    await import('#ui/utils/tests/createMockToggleSwitch.util');

  return { ToggleSwitch: MockToggleSwitch };
});

vi.mock('../ColumnOrderSectionContext/actions', () => ({
  useReorderColumns: () => mockReorderColumns,
  useToggleColumnPin: () => mockToggleColumnPin,
  useToggleColumnVisibility: () => mockToggleColumnVisibility,
}));

import { ColumnOrderSectionBody } from './ColumnOrderSectionBody.component';

const noGroupingKeys: readonly string[] = [];
const groupedById: readonly string[] = ['id'];

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  mockReorderColumns.mockReset();
  mockToggleColumnPin.mockReset();
  mockToggleColumnVisibility.mockReset();
  mockUseGetGroupingKeys.mockReset();
  mockUseGetGroupingKeys.mockReturnValue(noGroupingKeys);
});

describe('ColumnOrderSectionBody', () => {
  it('renders ordered settings columns with static rows locked', () => {
    render(<ColumnOrderSectionBody />);

    const nameRow = screen.getByTestId('item-name');
    expect(nameRow.dataset.draggable).toBe('false');
    expect(within(nameRow).getByTestId('lock-icon')).toBeDefined();

    const idRow = screen.getByTestId('item-id');
    expect(idRow.dataset.draggable).toBe('true');

    expect(screen.queryByTestId('item-skip')).toBeNull();
  });

  it('locks a grouping key that is not a static column', () => {
    mockUseGetGroupingKeys.mockReturnValue(groupedById);

    render(<ColumnOrderSectionBody />);

    const idRow = within(screen.getByTestId('item-id'));
    expect(idRow.getByTestId('lock-icon')).toBeDefined();
    expect(
      idRow.getByRole<HTMLButtonElement>('button', { name: 'Pin-on' }).disabled,
    ).toBe(true);
    expect(
      idRow.getByRole<HTMLButtonElement>('button', { name: 'Show-on' })
        .disabled,
    ).toBe(true);
  });

  it('dispatches toggle actions from row controls', () => {
    render(<ColumnOrderSectionBody />);

    fireEvent.click(
      within(screen.getByTestId('item-id')).getByLabelText('Pin-on'),
    );
    fireEvent.click(
      within(screen.getByTestId('item-id')).getByLabelText('Show-on'),
    );

    expect(mockToggleColumnPin).toHaveBeenCalledWith({
      columnKey: 'id',
      isPinning: false,
    });
    expect(mockToggleColumnVisibility).toHaveBeenCalledWith({
      columnKey: 'id',
      isVisible: false,
    });
  });

  it('dispatches reorder changes from the draggable list', () => {
    render(<ColumnOrderSectionBody />);

    fireEvent.click(screen.getByRole('button', { name: 'Reorder' }));

    expect(mockReorderColumns).toHaveBeenCalledWith(['id', 'name']);
  });
});
