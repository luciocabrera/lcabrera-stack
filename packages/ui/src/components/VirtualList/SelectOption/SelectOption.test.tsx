// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import {
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { SelectOptionProps } from './SelectOption.types';

import { styles } from '../VirtualList.stylex';
import { SelectOption } from './SelectOption.component';

afterEach(cleanup);

const renderOption = (props: Partial<SelectOptionProps> = {}) => {
  const onToggle = vi.fn();

  render(
    <SelectOption
      id='list-option-2'
      index={2}
      isActive={false}
      isLoading={false}
      isSelected={false}
      onToggle={onToggle}
      option='Alpha'
      setSize={5}
      {...props}
    />,
  );

  return { onToggle, option: screen.getByRole('option') };
};

const getCheckbox = () =>
  document.querySelector<HTMLInputElement>('input[type="checkbox"]');

describe('SelectOption', () => {
  it('is an option named by its text alone, with its place in the set', () => {
    const { option } = renderOption();

    expect(screen.getByRole('option', { name: 'Alpha' })).toBe(option);
    expect(option.id).toBe('list-option-2');
    expect(option.getAttribute('aria-posinset')).toBe('3');
    expect(option.getAttribute('aria-setsize')).toBe('5');
    expect(option.getAttribute('aria-selected')).toBe('false');
    expect(option.getAttribute('aria-disabled')).toBe('false');
    expect(option.tabIndex).toBe(-1);
    expect(option.className).toBe(stylex.props(styles.option).className);
  });

  it('mirrors the selection in a checkbox nobody can reach', () => {
    const { option } = renderOption({ isSelected: true });

    expect(option.getAttribute('aria-selected')).toBe('true');
    expect(getCheckbox()?.checked).toBe(true);
    expect(getCheckbox()?.closest('[inert]')?.ariaHidden).toBe('true');
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('draws no checkbox in a single-choice list', () => {
    renderOption({ hasCheckbox: false });

    expect(getCheckbox()).toBeNull();
  });

  it('marks the active option', () => {
    const { option } = renderOption({ isActive: true });

    expect(option.className).toBe(
      stylex.props(styles.option, styles.optionActive).className,
    );
  });

  it('toggles on a click, Enter and Space only', () => {
    const { onToggle, option } = renderOption();

    fireEvent.click(option);
    expect(onToggle).toHaveBeenCalledTimes(1);

    expect(fireEvent.keyDown(option, { key: 'Enter' })).toBe(false);
    expect(fireEvent.keyDown(option, { key: ' ' })).toBe(false);
    expect(onToggle).toHaveBeenCalledTimes(3);

    expect(fireEvent.keyDown(option, { key: 'a' })).toBe(true);
    expect(onToggle).toHaveBeenCalledTimes(3);
  });

  it('keeps the focus where it is when pressed', () => {
    const { option } = renderOption();
    const event = createEvent.mouseDown(option);

    fireEvent(option, event);

    expect(event.defaultPrevented).toBe(true);
  });

  it('is disabled behind a placeholder while loading', () => {
    const { onToggle, option } = renderOption({ isLoading: true });

    expect(option.getAttribute('aria-disabled')).toBe('true');
    expect(getCheckbox()?.disabled).toBe(true);
    expect(option.querySelector(':scope > div')).not.toBeNull();
    expect(option.className).toBe(
      stylex.props(styles.option, styles.optionDisabled).className,
    );

    fireEvent.click(option);
    fireEvent.keyDown(option, { key: 'Enter' });

    expect(onToggle).not.toHaveBeenCalled();
  });

  it('shows no placeholder once loaded', () => {
    const { option } = renderOption();

    expect(option.querySelector(':scope > div')).toBeNull();
  });
});
