// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { Checkbox } from '#ui/components/Checkbox';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import { styles } from './Checkbox.stylex';

const overrideStyles = stylex.create({
  large: { height: 24, width: 24 },
});

const unmounts: (() => void)[] = [];

afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount();
  cleanup();
});

describe('Checkbox', () => {
  it('renders an unchecked checkbox without icon', () => {
    render(<Checkbox isChecked={false} />);

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox');
    expect(checkbox.checked).toBe(false);
  });

  it('renders check icon when checked', () => {
    render(<Checkbox dataTestId='checkbox-icon' isChecked isReadOnly />);

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox');
    expect(checkbox.checked).toBe(true);
    expect(screen.getByTestId('checkbox-icon')).not.toBeNull();
  });

  it('calls onChange when clicked', () => {
    const onChange = vi.fn();
    render(<Checkbox isChecked={false} onChange={onChange} />);

    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('does not call onChange when disabled', () => {
    render(<Checkbox isChecked={false} isDisabled onChange={vi.fn()} />);

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox');
    expect(checkbox.disabled).toBe(true);
  });

  it('renders without crashing when isReadOnly', () => {
    render(<Checkbox isChecked={false} isReadOnly />);

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox');
    expect(checkbox.readOnly).toBe(true);
    expect(checkbox.disabled).toBe(false);
  });

  it('does not render a testid element when dataTestId is not provided', () => {
    render(<Checkbox isChecked />);

    expect(screen.queryByTestId(/.*/)).toBeNull();
  });

  it('renders the box alone, with no id it was not given, when there is no label', () => {
    const { container } = render(<Checkbox aria-label='Reviewed' isChecked />);

    const checkbox = screen.getByRole('checkbox', { name: 'Reviewed' });

    expect([
      container.querySelector('label'),
      container.firstElementChild,
      checkbox.hasAttribute('id'),
    ]).toStrictEqual([null, checkbox.parentElement, false]);
  });

  it('names the box with a visible label beside it, tied by a generated id', () => {
    render(<Checkbox isChecked={false} label='Reviewed' />);

    const checkbox = screen.getByRole('checkbox', { name: 'Reviewed' });
    const label = screen.getByText('Reviewed');

    expect(label.tagName).toBe('LABEL');
    expect(checkbox.id).not.toBe('');
    expect(label.getAttribute('for')).toBe(checkbox.id);
  });

  it('keeps an id it is given, and labels through it', () => {
    render(<Checkbox id='reviewed' isChecked={false} label='Reviewed' />);

    expect(screen.getByLabelText('Reviewed').id).toBe('reviewed');
    expect(screen.getByText('Reviewed').getAttribute('for')).toBe('reviewed');
  });

  it('toggles from a click on its label', () => {
    const onChange = vi.fn();

    render(<Checkbox isChecked={false} label='Reviewed' onChange={onChange} />);

    fireEvent.click(screen.getByText('Reviewed'));

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('hands its ref the native input', () => {
    const ref = createRef<HTMLInputElement>();

    render(<Checkbox isChecked={false} label='Reviewed' ref={ref} />);

    expect(ref.current).toBe(screen.getByRole('checkbox'));
  });

  it('applies customStylex last, over its own box style', () => {
    render(
      <Checkbox
        aria-label='Reviewed'
        customStylex={overrideStyles.large}
        isChecked={false}
      />,
    );

    const checkbox = screen.getByRole('checkbox');

    expect(
      hasStylexStyle({ element: checkbox, style: overrideStyles.large }),
    ).toBe(true);
    expect(hasStylexStyle({ element: checkbox, style: styles.input })).toBe(
      false,
    );
  });

  it('hydrates the generated label id without a mismatch', async () => {
    const tree = (
      <Checkbox isChecked={false} label='Reviewed' name='reviewed' />
    );
    const container = renderServerMarkup(tree);
    const serverId = container.querySelector('input')?.id;
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    unmounts.push(unmount);

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Reviewed').id).toBe(serverId);
  });
});

const invalidOverride = stylex.create({
  border: { borderColor: 'rebeccapurple' },
});

describe('an invalid Checkbox', () => {
  it.each([true, 'true'] as const)(
    'draws the invalid border for aria-invalid=%s',
    (invalid) => {
      render(
        <Checkbox
          aria-invalid={invalid}
          aria-label='Agree'
          isChecked={false}
        />,
      );

      expect(
        hasStylexStyle({
          element: screen.getByRole('checkbox'),
          style: styles.inputInvalid,
        }),
      ).toBe(true);
    },
  );

  it.each([undefined, false, 'false'] as const)(
    'keeps the plain border for aria-invalid=%s',
    (invalid) => {
      render(
        <Checkbox
          aria-invalid={invalid}
          aria-label='Agree'
          isChecked={false}
        />,
      );

      expect(
        hasStylexStyle({
          element: screen.getByRole('checkbox'),
          style: styles.inputInvalid,
        }),
      ).toBe(false);
    },
  );

  it('lets customStylex override the invalid border', () => {
    render(
      <Checkbox
        aria-invalid
        aria-label='Agree'
        customStylex={invalidOverride.border}
        isChecked={false}
      />,
    );

    const element = screen.getByRole('checkbox');

    expect(hasStylexStyle({ element, style: invalidOverride.border })).toBe(
      true,
    );
    expect(hasStylexStyle({ element, style: styles.inputInvalid })).toBe(false);
  });
});
