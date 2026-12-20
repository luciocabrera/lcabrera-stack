// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { SelectAllOption } from './SelectAllOption.component';

afterEach(cleanup);

type RenderSelectAllArgs = {
  readonly isAllSelected?: boolean;
  readonly isLoading?: boolean;
};

const renderSelectAll = ({
  isAllSelected = false,
  isLoading = false,
}: RenderSelectAllArgs = {}) => {
  const onSelectAll = vi.fn();

  render(
    <SelectAllOption
      id='list-option-0'
      index={0}
      isActive={false}
      isAllSelected={isAllSelected}
      isLoading={isLoading}
      onSelectAll={onSelectAll}
      setSize={4}
    />,
  );

  return { onSelectAll, option: screen.getByRole('option') };
};

describe('SelectAllOption', () => {
  it('offers to select everything while something is left', () => {
    const { onSelectAll, option } = renderSelectAll();

    expect(screen.getByRole('option', { name: 'Select All' })).toBe(option);
    expect(option.getAttribute('aria-selected')).toBe('false');
    expect(option.id).toBe('list-option-0');

    fireEvent.click(option);

    expect(onSelectAll).toHaveBeenCalledTimes(1);
  });

  it('offers to deselect everything once all is selected', () => {
    const { option } = renderSelectAll({ isAllSelected: true });

    expect(screen.getByRole('option', { name: 'Deselect All' })).toBe(option);
    expect(option.getAttribute('aria-selected')).toBe('true');
  });

  it('is disabled while loading', () => {
    const { onSelectAll, option } = renderSelectAll({ isLoading: true });

    fireEvent.click(option);

    expect(option.getAttribute('aria-disabled')).toBe('true');
    expect(onSelectAll).not.toHaveBeenCalled();
  });
});
