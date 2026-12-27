// @vitest-environment jsdom

import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { VirtualSelectProps } from './VirtualSelect.types';

import { VirtualSelect } from './VirtualSelect.component';

const OPTIONS = [
  { label: 'Alpha', value: 'alpha-id' },
  { label: 'Bravo', value: 'bravo-id' },
  { label: 'Charlie', value: 'charlie-id' },
];

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect() {}

      public observe() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

type HarnessProps = Partial<VirtualSelectProps>;

const Harness = ({
  mode = 'single',
  onChange,
  selected: initial = [],
  ...props
}: HarnessProps) => {
  const [selected, setSelected] = useState(initial);

  return (
    <>
      <label htmlFor='trigger' id='outside'>
        Status
      </label>
      <p id='hint'>Pick with care</p>
      <VirtualSelect
        aria-labelledby='outside'
        id='trigger'
        mode={mode}
        onChange={(next) => {
          setSelected(next);
          onChange?.(next);
        }}
        options={OPTIONS}
        selected={selected}
        {...props}
      />
      <button type='button'>After</button>
    </>
  );
};

const renderSelect = (props: HarnessProps = {}) => {
  const onChange = vi.fn();

  render(<Harness onChange={onChange} {...props} />);

  return { onChange };
};

const getTrigger = () => {
  const trigger = document.querySelector<HTMLElement>('#trigger');

  if (trigger === null) throw new Error('Expected a trigger');

  return trigger;
};

const getSearchBox = () => screen.getByRole('combobox');

const queryList = () => screen.queryByRole('listbox');

const press = (key: string) => {
  const target = document.activeElement ?? document.body;
  const event = createEvent.keyDown(target, { key });

  fireEvent(target, event);

  return event;
};

const activeText = () => {
  const id = getSearchBox().getAttribute('aria-activedescendant');

  return id === null
    ? undefined
    : document.querySelector(`[id="${CSS.escape(id)}"]`)?.textContent;
};

const openWithArrow = () => {
  act(() => {
    getTrigger().focus();
  });
  press('ArrowDown');
};

describe('VirtualSelect from the keyboard', () => {
  it('focuses the trigger, without opening it, when its label is clicked', () => {
    renderSelect();
    const label = screen.getByText('Status');
    const event = createEvent.click(label);

    fireEvent(label, event);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(getTrigger());
    expect(queryList()).toBeNull();
  });

  it('focuses the trigger when its own label is clicked', () => {
    renderSelect({
      'aria-labelledby': undefined,
      id: undefined,
      label: 'State',
    });

    fireEvent.click(screen.getByText('State'));

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'State Select...' }),
    );
  });

  it('is named by the outside label alone', () => {
    renderSelect({
      'aria-describedby': 'hint',
      'aria-invalid': true,
      selected: ['bravo-id'],
    });
    const trigger = screen.getByRole('button', { name: 'Status' });

    expect(trigger).toBe(getTrigger());
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(
      screen.getByRole('button', { description: 'Bravo Pick with care' }),
    ).toBe(trigger);
  });

  it('opens on the search box with nothing active, then walks and picks', () => {
    const { onChange } = renderSelect();

    openWithArrow();
    expect(document.activeElement).toBe(getSearchBox());
    expect(activeText()).toBeUndefined();
    expect(getTrigger().getAttribute('aria-controls')).toBe(queryList()?.id);
    expect(queryList()?.getAttribute('aria-labelledby')).toBe('outside');
    expect(queryList()?.getAttribute('aria-label')).toBeNull();

    press('ArrowDown');
    press('ArrowDown');
    expect(activeText()).toBe('Bravo');

    press('Enter');
    expect(onChange).toHaveBeenCalledExactlyOnceWith(['bravo-id']);
    expect(queryList()).toBeNull();
    expect(document.activeElement).toBe(getTrigger());
  });

  it('opens on the value it holds, and keeps it when picked again', () => {
    const { onChange } = renderSelect({ selected: ['bravo-id'] });

    openWithArrow();
    expect(activeText()).toBe('Bravo');

    press('Enter');
    expect(onChange).toHaveBeenLastCalledWith(['bravo-id']);
    expect(queryList()).toBeNull();
  });

  it('keeps the value and closes when the chosen option is clicked', () => {
    const { onChange } = renderSelect({ selected: ['bravo-id'] });
    openWithArrow();

    fireEvent.click(screen.getByRole('option', { name: 'Bravo' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith(['bravo-id']);
    expect(queryList()).toBeNull();
    expect(getTrigger().textContent).toContain('Bravo');
  });

  it('empties a single value when an option with an empty value is clicked', () => {
    const { onChange } = renderSelect({
      options: [{ label: 'None', value: '' }, ...OPTIONS],
      selected: ['bravo-id'],
    });
    openWithArrow();

    fireEvent.click(screen.getByRole('option', { name: 'None' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith(['']);
    expect(queryList()).toBeNull();
  });

  it('takes a chosen option out when it is clicked in multi mode', () => {
    const { onChange } = renderSelect({
      mode: 'multi',
      selected: ['alpha-id', 'bravo-id'],
    });
    openWithArrow();

    fireEvent.click(screen.getByRole('option', { name: 'Bravo' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith(['alpha-id']);
    expect(queryList()).not.toBeNull();
  });

  it.each(['Delete', 'Backspace'])('clears a single value with %s', (key) => {
    const { onChange } = renderSelect({ selected: ['bravo-id'] });
    act(() => {
      getTrigger().focus();
    });

    press(key);

    expect(onChange).toHaveBeenCalledExactlyOnceWith([]);
  });

  it('closes on Escape, and only itself', () => {
    const onSurroundingKeyDown = vi.fn();
    const onOpenChange = vi.fn();
    renderSelect({ onOpenChange });
    document.body.addEventListener('keydown', onSurroundingKeyDown);

    openWithArrow();
    onSurroundingKeyDown.mockClear();
    const event = press('Escape');

    expect(queryList()).toBeNull();
    expect(document.activeElement).toBe(getTrigger());
    expect(event.defaultPrevented).toBe(true);
    expect(onSurroundingKeyDown).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    onOpenChange.mockClear();
    act(() => {
      screen.getByRole('button', { name: 'After' }).focus();
    });
    expect(onOpenChange).not.toHaveBeenCalled();

    act(() => {
      getTrigger().focus();
    });
    const second = press('Escape');
    expect(second.defaultPrevented).toBe(false);
    expect(onSurroundingKeyDown).toHaveBeenCalledTimes(1);

    document.body.removeEventListener('keydown', onSurroundingKeyDown);
  });

  it('lets an unfinished composition keep its Escape', () => {
    renderSelect();
    openWithArrow();

    fireEvent.keyDown(getSearchBox(), { isComposing: true, key: 'Escape' });

    expect(queryList()).not.toBeNull();
  });

  it('closes when the focus goes elsewhere, not when it moves inside', () => {
    renderSelect();
    openWithArrow();

    act(() => {
      getTrigger().focus();
    });
    expect(queryList()).not.toBeNull();

    press('ArrowDown');
    expect(document.activeElement).toBe(getSearchBox());

    fireEvent.focusOut(getSearchBox());
    expect(queryList()).not.toBeNull();

    act(() => {
      screen.getByRole('button', { name: 'After' }).focus();
    });
    expect(queryList()).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'After' }),
    );
  });

  it('keeps a multi-select open while picking', () => {
    const { onChange } = renderSelect({ mode: 'multi' });

    openWithArrow();
    press('End');
    press('Enter');

    expect(onChange).toHaveBeenLastCalledWith(['charlie-id']);
    expect(queryList()).not.toBeNull();
    expect(document.activeElement).toBe(getSearchBox());
    expect(
      screen
        .getByRole('option', { name: 'Charlie' })
        .getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('returns to the trigger without scrolling the page', () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    renderSelect();
    openWithArrow();
    focus.mockClear();

    press('Escape');

    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    focus.mockRestore();
  });

  it('gives the trigger an id of its own when only its label has one', () => {
    renderSelect({ id: undefined, selected: ['alpha-id'] });
    const trigger = screen.getByRole('button', { description: 'Alpha' });

    expect(trigger.id).toMatch(/^virtual-select-trigger-/);
  });

  it('gives the trigger no id without a label or an id', () => {
    renderSelect({ 'aria-labelledby': undefined, id: undefined });

    expect(screen.getByRole('button', { name: 'Select...' }).id).toBe('');
  });

  it('returns to the trigger after a tag is removed', () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    renderSelect({ mode: 'multi', selected: ['alpha-id'] });

    fireEvent.click(screen.getByRole('button', { name: 'Remove Alpha' }));

    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    focus.mockRestore();

    expect(screen.queryByText('Alpha')).toBeNull();
    expect(document.activeElement).toBe(getTrigger());
  });

  it('does not pull the focus when a value is removed from the list', () => {
    renderSelect({ mode: 'multi', selected: ['alpha-id'] });
    openWithArrow();
    expect(activeText()).toBe('Alpha');

    press('Enter');

    expect(
      screen
        .getByRole('option', { name: 'Alpha' })
        .getAttribute('aria-selected'),
    ).toBe('false');
    expect(document.activeElement).toBe(getSearchBox());
  });

  it('leaves the focus alone when opened with a finger', () => {
    renderSelect();

    fireEvent(
      getTrigger(),
      Object.assign(
        new MouseEvent('click', { bubbles: true, cancelable: true }),
        { pointerType: 'touch' },
      ),
    );

    expect(queryList()).not.toBeNull();
    expect(document.activeElement).not.toBe(getSearchBox());
  });

  it('never takes the focus for a list that is always open', () => {
    renderSelect({ isAlwaysOpen: true, mode: 'multi' });

    expect(queryList()).not.toBeNull();
    expect(document.activeElement).toBe(document.body);
  });
});
