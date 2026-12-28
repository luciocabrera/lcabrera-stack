// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { ActionButtons } from './ActionButtons.component';
import { styles } from './ActionButtons.stylex';

afterEach(() => {
  cleanup();
});

describe('ActionButtons', () => {
  it('renders one button per action with its label', () => {
    render(
      <ActionButtons
        actions={[
          { label: 'Accept', onClick: () => {} },
          { label: 'Cancel', onClick: () => {} },
        ]}
      />,
    );

    expect(screen.getByRole('button', { name: 'Accept' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Cancel' })).not.toBeNull();
  });

  it('wires each onClick to its own button', () => {
    const onAccept = vi.fn();
    const onCancel = vi.fn();

    render(
      <ActionButtons
        actions={[
          { label: 'Accept', onClick: onAccept },
          { label: 'Cancel', onClick: onCancel },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    expect(onAccept).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('forwards extra Button props from the descriptor', () => {
    render(
      <ActionButtons
        actions={[{ isDisabled: true, label: 'Accept', onClick: () => {} }]}
      />,
    );

    const button = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Accept',
    });

    expect(button.disabled).toBe(true);
  });

  it('supports submit descriptors without onClick', () => {
    render(<ActionButtons actions={[{ label: 'Save', type: 'submit' }]} />);

    const button = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Save',
    });

    expect(button.type).toBe('submit');
  });

  it('applies group-level isBusy to every button', () => {
    render(
      <ActionButtons
        actions={[
          { label: 'Accept', onClick: () => {} },
          { label: 'Cancel', onClick: () => {} },
        ]}
        isBusy
      />,
    );

    const accept = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Accept',
    });
    const cancel = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Cancel',
    });

    expect(accept.getAttribute('aria-disabled')).toBe('true');
    expect(cancel.getAttribute('aria-disabled')).toBe('true');
  });

  it('takes two actions with one label when their keys differ', () => {
    const consoleError = vi.spyOn(console, 'error').mockReturnValue();

    render(
      <ActionButtons
        actions={[
          { key: 'first', label: 'Open' },
          { key: 'second', label: 'Open' },
        ]}
      />,
    );

    expect(screen.getAllByRole('button', { name: 'Open' })).toHaveLength(2);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('breaks a label into lines, except beside an icon', () => {
    render(
      <ActionButtons
        actions={[
          { label: 'Plain' },
          { icon: <svg aria-hidden />, label: 'With icon' },
        ]}
      />,
    );
    const whole = (stylex.props(styles.wholeLabel).className ?? '').split(' ');
    const hasWholeLabel = (label: string) => {
      const { classList } = screen.getByText(label);

      return whole.every((name) => classList.contains(name));
    };

    expect(hasWholeLabel('Plain')).toBe(true);
    expect(hasWholeLabel('With icon')).toBe(false);
  });

  it('wraps the buttons in a single container div', () => {
    render(
      <ActionButtons
        actions={[
          { label: 'Accept', onClick: () => {} },
          { label: 'Cancel', onClick: () => {} },
        ]}
      />,
    );

    const container = screen.getByTestId('action-buttons');

    expect(container.tagName).toBe('DIV');
    expect(container.querySelectorAll('button')).toHaveLength(2);
  });
});
