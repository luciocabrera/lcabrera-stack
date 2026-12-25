// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { ToggleSwitch } from '#ui/components/ToggleSwitch';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from './ToggleSwitch.stylex';

const overrideStyles = stylex.create({
  accent: { backgroundColor: 'rebeccapurple' },
});

afterEach(cleanup);

describe('ToggleSwitch', () => {
  it('renders a switch role with checked=false when isChecked is false', () => {
    render(
      <ToggleSwitch isChecked={false} label='Toggle' onChange={vi.fn()} />,
    );

    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe(
      'false',
    );
  });

  it('renders a switch role with checked=true when isChecked is true', () => {
    render(<ToggleSwitch isChecked label='Toggle' onChange={vi.fn()} />);

    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe(
      'true',
    );
  });

  it('renders the label text when label prop is provided', () => {
    render(
      <ToggleSwitch
        isChecked={false}
        label='Enable notifications'
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText('Enable notifications').textContent).toBe(
      'Enable notifications',
    );
  });

  it('sets labelId on the element that renders the label', () => {
    render(
      <ToggleSwitch
        isChecked={false}
        label='Toggle'
        labelId='toggle-label'
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText('Toggle').id).toBe('toggle-label');
  });

  it('calls onChange with true when unchecked switch is clicked', () => {
    const handleChange = vi.fn();

    render(
      <ToggleSwitch isChecked={false} label='Toggle' onChange={handleChange} />,
    );

    fireEvent.click(screen.getByRole('switch'));

    expect(handleChange).toHaveBeenCalledWith(true);
  });

  it('renders as disabled when isDisabled is true', () => {
    render(
      <ToggleSwitch
        isChecked={false}
        isDisabled
        label='Toggle'
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole<HTMLInputElement>('switch').disabled).toBe(true);
  });

  it('forwards focus and blur events and respects a custom id', () => {
    const handleBlur = vi.fn();
    const handleFocus = vi.fn();

    render(
      <ToggleSwitch
        id='notifications-toggle'
        isChecked={false}
        label='Notifications'
        onBlur={handleBlur}
        onChange={vi.fn()}
        onFocus={handleFocus}
      />,
    );

    const toggle = screen.getByLabelText('Notifications');

    fireEvent.focus(toggle);
    fireEvent.blur(toggle);

    expect(toggle.getAttribute('id')).toBe('notifications-toggle');
    expect(handleFocus).toHaveBeenCalledTimes(1);
    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it('hands its ref the native input', () => {
    const ref = createRef<HTMLInputElement>();

    render(
      <ToggleSwitch
        isChecked={false}
        label='Alerts'
        onChange={vi.fn()}
        ref={ref}
      />,
    );

    expect(ref.current).toBe(screen.getByRole('switch'));
  });

  it('applies customStylex last, over its checked track and its focus ring', () => {
    render(
      <ToggleSwitch
        customStylex={overrideStyles.accent}
        isChecked
        label='Alerts'
        onChange={vi.fn()}
      />,
    );

    const toggle = screen.getByRole('switch');
    const track = toggle.parentElement as HTMLElement;

    fireEvent.focus(toggle);

    expect([
      hasStylexStyle({ element: track, style: overrideStyles.accent }),
      hasStylexStyle({ element: track, style: styles.trackChecked }),
      hasStylexStyle({ element: track, style: styles.trackFocus }),
    ]).toStrictEqual([true, false, true]);
  });
});
