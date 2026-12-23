// @vitest-environment jsdom

import type { RefObject } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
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

const { countVisibleTagsMock, mockUseClickOutside, triggerOutsideClick } =
  vi.hoisted(() => {
    let onClickOutside: (() => void) | undefined;

    return {
      countVisibleTagsMock: vi.fn(() => 1),
      mockUseClickOutside: vi.fn(
        (args: {
          readonly onClickOutside: () => void;
          readonly ref: RefObject<HTMLDivElement | null>;
        }) => {
          onClickOutside = args.onClickOutside;
        },
      ),
      triggerOutsideClick: () => {
        onClickOutside?.();
      },
    };
  });

vi.mock('#ui/hooks', async () => {
  const actual = await vi.importActual<typeof import('#ui/hooks')>('#ui/hooks');

  return {
    ...actual,
    useClickOutside: mockUseClickOutside,
  };
});

vi.mock('./utils', async () => {
  const actual = await vi.importActual<typeof import('./utils')>('./utils');

  return {
    ...actual,
    countVisibleTags: countVisibleTagsMock,
  };
});

import { Text } from '#ui/components/Text';

import { VirtualSelect } from './VirtualSelect.component';
import { styles } from './VirtualSelect.stylex';

const resizeObserverCallbackRef: {
  current: ResizeObserverCallback | undefined;
} = {
  current: undefined,
};

beforeEach(() => {
  resizeObserverCallbackRef.current = undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public constructor(callback: ResizeObserverCallback) {
        resizeObserverCallbackRef.current = callback;
      }

      public disconnect() {}

      public observe() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

const TEN_OPTIONS = [
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
];

describe('VirtualSelect', () => {
  it('maps static options into the list and reports the newly selected value in single mode', async () => {
    const onChange = vi.fn();
    const onOpenChange = vi.fn();

    render(
      <VirtualSelect
        mode='single'
        onChange={onChange}
        onOpenChange={onOpenChange}
        options={[
          { label: 'Alpha', value: 'alpha-id' },
          { label: 'Bravo', value: 'bravo-id' },
        ]}
        selected={[]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Select...' }));

    expect(screen.getByRole('listbox')).toBeTruthy();
    expect(screen.getByRole('option', { name: 'Alpha' })).toBeTruthy();
    expect(onOpenChange).toHaveBeenNthCalledWith(1, true);
    const firstUseClickOutsideCallArgs = mockUseClickOutside.mock.calls[0]?.[0];
    expect(firstUseClickOutsideCallArgs).toBeDefined();
    expect(firstUseClickOutsideCallArgs?.ref.current).not.toBeNull();

    fireEvent.click(screen.getByRole('option', { name: 'Bravo' }));

    expect(onChange).toHaveBeenCalledWith(['bravo-id']);
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).toBeNull();
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('shows the loaded count by default, inside the panel that holds the listbox', () => {
    render(
      <VirtualSelect
        mode='single'
        onChange={vi.fn()}
        options={TEN_OPTIONS}
        selected={[]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Select...' }));

    const panel = screen.getByRole('listbox').parentElement;
    if (!panel) {
      throw new Error('Expected the listbox to sit in a panel');
    }

    expect(within(panel).getByText('Loaded: 10')).toBeTruthy();
  });

  it('renders no loaded count when shouldShowLoadedCount is false', () => {
    render(
      <VirtualSelect
        mode='single'
        onChange={vi.fn()}
        options={TEN_OPTIONS}
        selected={[]}
        shouldShowLoadedCount={false}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Select...' }));

    expect(screen.getByRole('listbox')).toBeTruthy();
    expect(screen.queryByText(/Loaded:/)).toBeNull();
  });

  it('does not notify onOpenChange on mount', () => {
    const onOpenChange = vi.fn();

    render(
      <VirtualSelect
        mode='single'
        onChange={() => void 0}
        onOpenChange={onOpenChange}
        options={['Alpha']}
        selected={[]}
      />,
    );

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('does not open when busy and renders a disabled trigger', () => {
    render(
      <VirtualSelect
        isBusy
        mode='single'
        onChange={() => void 0}
        options={['Alpha', 'Bravo']}
        selected={[]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Select...' });

    expect(trigger.hasAttribute('disabled')).toBe(true);

    fireEvent.click(trigger);

    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('closes when the outside-click handler fires', async () => {
    const onOpenChange = vi.fn();

    render(
      <VirtualSelect
        mode='single'
        onChange={() => void 0}
        onOpenChange={onOpenChange}
        options={['Alpha', 'Bravo']}
        selected={[]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Select...' }));
    expect(screen.getByRole('listbox')).toBeTruthy();

    act(() => {
      triggerOutsideClick();
    });

    await waitFor(() => {
      expect(screen.queryByRole('listbox')).toBeNull();
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('removes a selected tag in multi mode through the toggle-option action', () => {
    const onChange = vi.fn();
    countVisibleTagsMock.mockReturnValue(1);

    render(
      <VirtualSelect
        mode='multi'
        onChange={onChange}
        options={[
          { label: 'Alpha', value: 'alpha-id' },
          { label: 'Bravo', value: 'bravo-id' },
        ]}
        selected={['alpha-id', 'bravo-id']}
      />,
    );

    act(() => {
      resizeObserverCallbackRef.current?.([], {} as ResizeObserver);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Remove Alpha' }));

    expect(countVisibleTagsMock).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith(['bravo-id']);
  });

  it('keeps multi-select open and forwards the full selected value list', () => {
    const onChange = vi.fn();
    const onOpenChange = vi.fn();

    render(
      <VirtualSelect
        mode='multi'
        onChange={onChange}
        onOpenChange={onOpenChange}
        options={[
          { label: 'Alpha', value: 'alpha-id' },
          { label: 'Bravo', value: 'bravo-id' },
        ]}
        selected={['alpha-id']}
      />,
    );

    fireEvent.click(screen.getByRole('button', { expanded: false }));
    fireEvent.click(
      within(screen.getByRole('listbox')).getByRole('option', {
        name: 'Bravo',
      }),
    );

    expect(onChange).toHaveBeenCalledWith(['alpha-id', 'bravo-id']);
    expect(screen.getByRole('listbox')).toBeTruthy();
    expect(onOpenChange).not.toHaveBeenLastCalledWith(false);
  });

  it('fires onFetchInitial on mount now that the data provider lives on the select', () => {
    const onFetchInitial = vi.fn();

    render(
      <VirtualSelect
        dataState={{
          data: [],
          hasMore: false,
          isLoading: true,
          isLoadingMore: false,
        }}
        mode='multi'
        onChange={() => void 0}
        onFetchInitial={onFetchInitial}
        selected={[]}
      />,
    );

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onFetchInitial).toHaveBeenCalledTimes(1);
  });

  it('submits one hidden input per selected value under its name', () => {
    const { container } = render(
      <VirtualSelect
        mode='multi'
        name='state'
        onChange={() => void 0}
        options={[
          { label: 'Alpha', value: 'alpha-id' },
          { label: 'Bravo', value: 'bravo-id' },
        ]}
        selected={['alpha-id', 'bravo-id']}
      />,
    );

    expect(
      [...container.querySelectorAll('input')].map((input) => [
        input.type,
        input.name,
        input.value,
      ]),
    ).toStrictEqual([
      ['hidden', 'state', 'alpha-id'],
      ['hidden', 'state', 'bravo-id'],
    ]);
  });

  it('renders no hidden input without a name', () => {
    const { container } = render(
      <VirtualSelect
        mode='single'
        onChange={() => void 0}
        options={['Alpha']}
        selected={['Alpha']}
      />,
    );

    expect(screen.getByRole('button', { name: 'Alpha' })).toBeTruthy();
    expect(container.querySelector('input[type="hidden"]')).toBeNull();
  });

  it('shows a visible label and names the trigger by it', () => {
    render(
      <VirtualSelect
        label='State'
        mode='single'
        onChange={() => void 0}
        options={['Alpha']}
        selected={[]}
      />,
    );

    const label = screen.getByText('State');

    expect(document.querySelector('body > div > div > span')).toBe(label);
    const trigger = screen.getByRole('button', { name: 'State Select...' });

    expect(label.tagName).toBe('SPAN');
    expect(label.className).toBe(
      render(
        <Text as='span' customStylex={styles.label} size='sm' weight='medium'>
          Reference
        </Text>,
      ).container.firstElementChild?.className,
    );
    expect(trigger.getAttribute('aria-labelledby')).toBe(
      `${label.id} ${trigger.id}`,
    );
    expect(label.id).toMatch(/^virtual-select-label-/);
  });

  it('renders no label element without a label', () => {
    const { container } = render(
      <VirtualSelect
        mode='single'
        onChange={() => void 0}
        options={['Alpha']}
        selected={[]}
      />,
    );

    expect(container.querySelector('[id^="virtual-select-label-"]')).toBeNull();
    expect(container.querySelector(':scope > div > span')).toBeNull();
    expect(
      screen
        .getByRole('button', { name: 'Select...' })
        .getAttribute('aria-labelledby'),
    ).toBeNull();
  });

  it('names an always-open listbox by its visible label', () => {
    render(
      <VirtualSelect
        isAlwaysOpen
        label='State'
        mode='multi'
        onChange={() => void 0}
        options={['Alpha']}
        selected={[]}
      />,
    );

    expect(screen.getByRole('listbox', { name: 'State' })).toBeTruthy();
  });

  it('names the opened listbox of a collapsed select by its visible label', () => {
    render(
      <VirtualSelect
        label='State'
        mode='single'
        onChange={() => void 0}
        options={['Alpha']}
        selected={[]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'State Select...' }));

    expect(screen.getByRole('listbox', { name: 'State' })).toBeTruthy();
  });

  it('leaves the listbox without aria-labelledby when there is no label', () => {
    render(
      <VirtualSelect
        isAlwaysOpen
        mode='multi'
        onChange={() => void 0}
        options={['Alpha']}
        selected={[]}
      />,
    );

    expect(
      screen.getByRole('listbox').getAttribute('aria-labelledby'),
    ).toBeNull();
  });
});
