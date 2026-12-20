// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { SortItemContent } from './SortItemContent.component';

const handlers = { onRemove: vi.fn(), onToggleDirection: vi.fn() };

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('SortItemContent', () => {
  it.each([
    { direction: 'asc', name: 'Sort Price ascending' },
    { direction: 'desc', name: 'Sort Price descending' },
    { direction: undefined, name: 'Sort Price descending' },
  ] as const)('names the $direction direction', ({ direction, name }) => {
    render(
      <SortItemContent
        {...handlers}
        isBusy={false}
        item={{ columnKey: 'price', direction, label: 'Price' }}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name }));

    expect(handlers.onToggleDirection).toHaveBeenCalledWith('price');
    expect(screen.getByText(name)).toBeDefined();
  });

  it('removes the sort it names', () => {
    render(
      <SortItemContent
        {...handlers}
        isBusy={false}
        item={{ columnKey: 'price', direction: 'asc', label: 'Price' }}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Remove Price sort' }));

    expect(handlers.onRemove).toHaveBeenCalledWith('price');
  });
});
