// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { VirtualListBodyOptionsProps } from './VirtualListBodyOptions.types';

import { VirtualListProvider } from '../../contexts';
import { useSetActiveIndex } from '../../contexts/list/actions';
import { VirtualListBodyOptions } from './VirtualListBodyOptions.component';

afterEach(cleanup);

type ProviderShellProps = {
  readonly children: ReactNode;
  readonly hasMore?: boolean;
  readonly onChange?: (filter?: unknown) => void;
  readonly selectedValues?: readonly string[];
};

const ProviderShell = ({
  children,
  hasMore = false,
  onChange = vi.fn(),
  selectedValues = [],
}: ProviderShellProps) => (
  <VirtualListProvider
    dataState={{
      data: ['Alpha', 'Beta', 'Gamma'],
      hasMore,
      isLoading: false,
      isLoadingMore: false,
    }}
    filter={{ type: 'select', values: selectedValues }}
    listState={{
      hasCheckboxes: true,
      hasSelectAll: true,
      listboxId: 'list',
      onChange,
    }}
  >
    {children}
  </VirtualListProvider>
);

const ActivateButton = ({ index }: { readonly index: number }) => {
  const setActiveIndex = useSetActiveIndex();

  return (
    <button
      onClick={() => {
        setActiveIndex(index);
      }}
      type='button'
    >
      activate {index}
    </button>
  );
};

const optionNames = () =>
  screen.queryAllByRole('option').map(({ textContent }) => textContent);

const fullWindowProps: VirtualListBodyOptionsProps = {
  endIndex: 4,
  offsetY: 0,
  startIndex: 0,
  totalHeight: 128,
};

describe('VirtualListBodyOptions', () => {
  it('renders the select-all row and every option inside the window', () => {
    render(
      <ProviderShell>
        <VirtualListBodyOptions {...fullWindowProps} />
      </ProviderShell>,
    );

    expect(screen.getByText('Select All')).toBeTruthy();
    expect(screen.getByText('Alpha')).toBeTruthy();
    expect(screen.getByText('Beta')).toBeTruthy();
    expect(screen.getByText('Gamma')).toBeTruthy();
  });

  it('renders only the rows between startIndex and endIndex', () => {
    render(
      <ProviderShell>
        <VirtualListBodyOptions
          {...fullWindowProps}
          endIndex={3}
          startIndex={1}
        />
      </ProviderShell>,
    );

    expect(screen.queryByText('Select All')).toBeNull();
    expect(screen.getByText('Alpha')).toBeTruthy();
    expect(screen.getByText('Beta')).toBeTruthy();
    expect(screen.queryByText('Gamma')).toBeNull();
  });

  it('emits a select-all filter through onChange', () => {
    const onChange = vi.fn();

    render(
      <ProviderShell onChange={onChange}>
        <VirtualListBodyOptions {...fullWindowProps} />
      </ProviderShell>,
    );

    fireEvent.click(screen.getByText('Select All'));

    expect(onChange).toHaveBeenCalledWith({
      type: 'select',
      values: ['Alpha', 'Beta', 'Gamma'],
    });
  });

  it('emits a deselect-all filter when every option is selected', () => {
    const onChange = vi.fn();

    render(
      <ProviderShell
        onChange={onChange}
        selectedValues={['Alpha', 'Beta', 'Gamma']}
      >
        <VirtualListBodyOptions {...fullWindowProps} />
      </ProviderShell>,
    );

    fireEvent.click(screen.getByText('Deselect All'));

    expect(onChange).toHaveBeenCalledWith({ type: 'select', values: [] });
  });

  it('renders nothing for an empty window', () => {
    render(
      <ProviderShell>
        <VirtualListBodyOptions
          {...fullWindowProps}
          endIndex={0}
          totalHeight={0}
        />
      </ProviderShell>,
    );

    expect(screen.queryByText('Select All')).toBeNull();
    expect(screen.queryAllByRole('option')).toHaveLength(0);
  });

  it('keeps the active option in the document when the window leaves it', () => {
    render(
      <ProviderShell>
        {[0, 1, 2, 3].map((index) => (
          <ActivateButton index={index} key={index} />
        ))}
        <VirtualListBodyOptions
          {...fullWindowProps}
          endIndex={3}
          startIndex={1}
        />
      </ProviderShell>,
    );

    expect(optionNames()).toEqual(['Alpha', 'Beta']);
    expect(
      screen.getByRole('option', { name: 'Alpha' }).parentElement?.parentElement
        ?.childElementCount,
    ).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'activate 1' }));
    expect(optionNames()).toEqual(['Alpha', 'Beta']);

    fireEvent.click(screen.getByRole('button', { name: 'activate 2' }));
    expect(optionNames()).toEqual(['Alpha', 'Beta']);

    fireEvent.click(screen.getByRole('button', { name: 'activate 3' }));
    expect(optionNames()).toEqual(['Alpha', 'Beta', 'Gamma']);
    const beyond = screen.getByRole('option', { name: 'Gamma' });
    expect(beyond.id).toBe('list-option-3');
    expect(beyond.parentElement?.getAttribute('style')).toContain('108px');

    fireEvent.click(screen.getByRole('button', { name: 'activate 0' }));
    expect(optionNames()).toEqual(['Alpha', 'Beta', 'Select All']);
  });

  it('tells each option its place, and the size of the set once it is known', () => {
    const { rerender } = render(
      <ProviderShell>
        <VirtualListBodyOptions {...fullWindowProps} />
      </ProviderShell>,
    );
    const beta = screen.getByRole('option', { name: 'Beta' });

    expect(beta.getAttribute('aria-posinset')).toBe('3');
    expect(beta.getAttribute('aria-setsize')).toBe('4');

    rerender(
      <ProviderShell hasMore>
        <VirtualListBodyOptions {...fullWindowProps} />
      </ProviderShell>,
    );

    expect(
      screen.getByRole('option', { name: 'Beta' }).getAttribute('aria-setsize'),
    ).toBe('-1');
  });
});
