// @vitest-environment jsdom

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

import type { VirtualListProps } from './VirtualList.types';

import { VirtualList } from './VirtualList.component';

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      disconnect() {}

      observe() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

const LONG = Array.from({ length: 200 }, (_, index) => `Item ${index}`);

const createDataState = (data: readonly string[]) => ({
  data,
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
});

const renderList = (props: Partial<VirtualListProps> = {}) => {
  const onChange = vi.fn();
  const view = render(
    <VirtualList
      dataState={createDataState(['Alpha', 'Beta', 'Gamma'])}
      onChange={onChange}
      {...props}
    />,
  );

  return { onChange, view };
};

const getSearchBox = () => screen.getByRole<HTMLInputElement>('combobox');

const activeOption = () => {
  const id = getSearchBox().getAttribute('aria-activedescendant');

  return id === null
    ? undefined
    : document.querySelector(`[id="${CSS.escape(id)}"]`);
};

const press = (init: KeyboardEventInit | string) =>
  fireEvent.keyDown(
    getSearchBox(),
    typeof init === 'string' ? { key: init } : init,
  );

describe('VirtualList from the keyboard', () => {
  it('ties the search box to the list it controls', () => {
    renderList();
    const listbox = screen.getByRole('listbox', { name: 'Options' });
    const searchBox = screen.getByRole('combobox', {
      name: 'Search options...',
    });

    expect(listbox.id).toMatch(/^virtual-list-listbox-/);
    expect(searchBox.getAttribute('aria-controls')).toBe(listbox.id);
    expect(searchBox.getAttribute('aria-expanded')).toBe('true');
    expect(searchBox.getAttribute('aria-autocomplete')).toBe('list');
    expect(searchBox.getAttribute('aria-activedescendant')).toBeNull();
    expect(listbox.getAttribute('aria-multiselectable')).toBe('true');
    expect(listbox.getAttribute('aria-busy')).toBe('false');
    expect(listbox.getAttribute('aria-labelledby')).toBeNull();
    expect(listbox.tabIndex).toBe(-1);
    expect(within(listbox).queryByRole('combobox')).toBeNull();
  });

  it('is a single-choice listbox without checkboxes', () => {
    renderList({ hasCheckboxes: false, hasSelectAll: false });

    expect(
      screen.getByRole('listbox').getAttribute('aria-multiselectable'),
    ).toBe('false');
  });

  it('moves the active option with the arrows, Home and End', () => {
    renderList();

    expect(press('ArrowDown')).toBe(false);
    expect(activeOption()?.textContent).toBe('Select All');
    press('ArrowDown');
    expect(activeOption()?.textContent).toBe('Alpha');
    press('End');
    expect(activeOption()?.textContent).toBe('Gamma');
    press('ArrowUp');
    expect(activeOption()?.textContent).toBe('Beta');
    press('Home');
    expect(activeOption()?.textContent).toBe('Select All');
  });

  it('leaves every other key to the search box', () => {
    renderList();

    expect(press('a')).toBe(true);
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']) {
      expect(press({ key: 'ArrowDown', [modifier]: true })).toBe(true);
    }
    expect(press({ isComposing: true, key: 'ArrowDown' })).toBe(true);

    expect(getSearchBox().getAttribute('aria-activedescendant')).toBeNull();
  });

  it('picks with Enter, once per press', () => {
    const { onChange } = renderList();

    press('ArrowDown');
    press('ArrowDown');

    expect(press('Enter')).toBe(false);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      type: 'select',
      values: ['Alpha'],
    });

    expect(press({ key: 'Enter', repeat: true })).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('activates the first match while searching', () => {
    renderList();

    fireEvent.change(getSearchBox(), { target: { value: 'a' } });
    expect(activeOption()?.textContent).toBe('Alpha');

    fireEvent.change(getSearchBox(), { target: { value: 'gam' } });
    expect(activeOption()?.textContent).toBe('Gamma');
  });

  it('controls nothing while there is nothing to choose from', () => {
    renderList();

    fireEvent.change(getSearchBox(), { target: { value: 'zzz' } });

    expect(getSearchBox().getAttribute('aria-expanded')).toBe('false');
    expect(getSearchBox().getAttribute('aria-controls')).toBeNull();
    expect(getSearchBox().getAttribute('aria-activedescendant')).toBeNull();
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('status').textContent).toBe('No options found');

    press('ArrowDown');
    press('Enter');
    expect(getSearchBox().getAttribute('aria-activedescendant')).toBeNull();
  });

  it('returns to the search box after clearing it', () => {
    renderList();

    fireEvent.change(getSearchBox(), { target: { value: 'gam' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(document.activeElement).toBe(getSearchBox());
    expect(getSearchBox().getAttribute('aria-activedescendant')).toBeNull();
  });

  it('continues from the option that was clicked', () => {
    renderList();

    fireEvent.click(screen.getByRole('option', { name: 'Beta' }));
    expect(activeOption()?.textContent).toBe('Beta');

    press('ArrowDown');
    expect(activeOption()?.textContent).toBe('Gamma');

    fireEvent.click(screen.getByRole('option', { name: 'Select All' }));
    expect(activeOption()?.textContent).toBe('Select All');
  });

  it('keeps the active option rendered and scrolled into a long list', () => {
    renderList({
      dataState: createDataState(LONG),
      hasSelectAll: false,
      listMaxHeight: '300px',
    });
    const listbox = screen.getByRole('listbox');

    press('End');

    expect(activeOption()?.textContent).toBe('Item 199');
    expect(activeOption()?.getAttribute('aria-posinset')).toBe('200');
    expect(listbox.scrollTop).toBeGreaterThan(190 * 36 - 400);

    press('Home');
    expect(activeOption()?.textContent).toBe('Item 0');
    expect(listbox.scrollTop).toBe(0);
  });

  it('does not scroll on its own while nothing is active', () => {
    renderList({ dataState: createDataState(LONG), hasSelectAll: false });
    const listbox = screen.getByRole('listbox');
    listbox.scrollTop = 500;

    fireEvent.change(getSearchBox(), { target: { value: 'Item' } });
    expect(listbox.scrollTop).toBe(0);

    listbox.scrollTop = 500;
    fireEvent.change(getSearchBox(), { target: { value: '' } });
    expect(listbox.scrollTop).toBe(500);
  });

  it.each([
    { active: 'Delta', data: ['Alpha', 'Beta', 'Delta'] },
    { active: undefined, data: ['Alpha', 'Beta'] },
    { active: undefined, data: ['Alpha'] },
  ])('keeps the active place over new data that reaches it: %o', (args) => {
    const { active, data } = args;
    const { view } = renderList({ hasSelectAll: false });
    press('End');

    view.rerender(
      <VirtualList
        dataState={createDataState(data)}
        hasSelectAll={false}
        onChange={vi.fn()}
      />,
    );

    expect(getSearchBox().hasAttribute('aria-activedescendant')).toBe(
      active !== undefined,
    );
    expect(activeOption()?.textContent).toBe(active);
  });

  it('names the filter buttons and tells which one is on', () => {
    renderList();
    const names = [
      'Show all options (3)',
      'Show only selected options (0)',
      'Show only unselected options (3)',
    ];
    const pressed = () =>
      names.map((name) =>
        screen.getByRole('button', { name }).getAttribute('aria-pressed'),
      );

    expect(pressed()).toEqual(['true', 'false', 'false']);

    fireEvent.click(screen.getByRole('button', { name: names[2] }));
    expect(pressed()).toEqual(['false', 'false', 'true']);
  });
});
