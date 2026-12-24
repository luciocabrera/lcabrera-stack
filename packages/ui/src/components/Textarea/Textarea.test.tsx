// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { Textarea } from '#ui/components/Textarea';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { expectFieldLabel } from '#ui/utils/tests/expectFieldLabel.util';
import { expectServerMarkupMatchesClient } from '#ui/utils/tests/expectServerMarkupMatchesClient.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from './Textarea.stylex';

const overrideStyles = stylex.create({
  tall: { height: '12rem' },
});

afterEach(cleanup);

describe('Textarea', () => {
  it('renders a bare native textarea with no wrapper when there is no label', () => {
    const { container } = render(<Textarea aria-label='Notes' />);

    expect(container.firstElementChild?.tagName).toBe('TEXTAREA');
    expect(container.querySelector('label')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Notes' })).toBe(
      container.firstElementChild,
    );
  });

  it('names the textarea with a visible label above it', () => {
    render(<Textarea label='Notes' />);

    expect(expectFieldLabel('Notes').tagName).toBe('TEXTAREA');
  });

  it('keeps an id it is given, and labels through it', () => {
    render(<Textarea id='notes' label='Notes' />);

    expect(screen.getByLabelText('Notes').id).toBe('notes');
    expect(screen.getByText('Notes').getAttribute('for')).toBe('notes');
  });

  it('is uncontrolled: it starts from defaultValue and keeps what the reader types', () => {
    render(
      <Textarea aria-label='Notes' defaultValue='First line' name='notes' />,
    );

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');

    expect(textarea.value).toBe('First line');
    expect(textarea.name).toBe('notes');

    fireEvent.change(textarea, { target: { value: 'First line\nSecond' } });

    expect(textarea.value).toBe('First line\nSecond');
  });

  it('is controlled by value and onChange', () => {
    const handleChange = vi.fn();
    const { rerender } = render(
      <Textarea aria-label='Notes' onChange={handleChange} value='Draft' />,
    );

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');

    fireEvent.change(textarea, { target: { value: 'Draft 2' } });

    expect(handleChange).toHaveBeenCalledTimes(1);

    rerender(
      <Textarea aria-label='Notes' onChange={handleChange} value='Final' />,
    );

    expect(textarea.value).toBe('Final');
  });

  it('passes native attributes through', () => {
    render(
      <Textarea
        aria-label='Notes'
        disabled
        maxLength={200}
        placeholder='Anything else?'
        required
        rows={6}
      />,
    );

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');

    expect([
      textarea.disabled,
      textarea.maxLength,
      textarea.placeholder,
      textarea.required,
      textarea.rows,
    ]).toStrictEqual([true, 200, 'Anything else?', true, 6]);
  });

  it('hands its ref the native textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();

    render(<Textarea aria-label='Notes' ref={ref} />);

    expect(ref.current).toBe(screen.getByRole('textbox'));
  });

  it('draws the shared input styles with a height that grows with its text', () => {
    render(<Textarea aria-label='Notes' />);

    expect(screen.getByRole('textbox').className).toBe(
      stylex.props(
        formInputStyles.input,
        styles.textarea,
        styles.blockSize(2, 20, spacing.xs),
      ).className,
    );
  });

  it.each(
    Object.keys(controlSizeVariants) as (keyof typeof controlSizeVariants)[],
  )('applies the %s size and keeps its own height', (size) => {
    render(<Textarea aria-label='Notes' size={size} />);

    expect(screen.getByRole('textbox').className).toBe(
      stylex.props(
        formInputStyles.input,
        controlSizeVariants[size],
        styles.textarea,
        styles.blockSize(2, 20, spacing.xs),
      ).className,
    );
  });

  it('does not hand maxRows to the native textarea', () => {
    render(<Textarea aria-label='Notes' maxRows={5} />);

    expect(screen.getByRole('textbox').hasAttribute('maxrows')).toBe(false);
  });

  it('applies customStylex last, over its own height', () => {
    render(
      <Textarea
        aria-label='Notes'
        customStylex={overrideStyles.tall}
        size='sm'
      />,
    );

    const textarea = screen.getByRole('textbox');

    expect([
      hasStylexStyle({ element: textarea, style: overrideStyles.tall }),
      hasStylexStyle({ element: textarea, style: styles.textarea }),
    ]).toStrictEqual([true, false]);
  });

  it('renders the same markup on the server and the client', () => {
    expectServerMarkupMatchesClient(
      <Textarea
        defaultValue='First line'
        id='notes'
        label='Notes'
        name='notes'
      />,
    );
  });
});

const invalidOverride = stylex.create({
  border: { borderColor: 'rebeccapurple' },
});

describe('an invalid Textarea', () => {
  it.each([true, 'true'] as const)(
    'draws the invalid border for aria-invalid=%s',
    (invalid) => {
      render(<Textarea aria-invalid={invalid} aria-label='Body' />);

      expect(
        hasStylexStyle({
          element: screen.getByRole('textbox'),
          style: formInputStyles.invalid,
        }),
      ).toBe(true);
    },
  );

  it.each([undefined, false, 'false'] as const)(
    'keeps the plain border for aria-invalid=%s',
    (invalid) => {
      render(<Textarea aria-invalid={invalid} aria-label='Body' />);

      expect(
        hasStylexStyle({
          element: screen.getByRole('textbox'),
          style: formInputStyles.invalid,
        }),
      ).toBe(false);
    },
  );

  it('lets customStylex override the invalid border', () => {
    render(
      <Textarea
        aria-invalid
        aria-label='Body'
        customStylex={invalidOverride.border}
      />,
    );

    const element = screen.getByRole('textbox');

    expect(hasStylexStyle({ element, style: invalidOverride.border })).toBe(
      true,
    );
    expect(hasStylexStyle({ element, style: formInputStyles.invalid })).toBe(
      false,
    );
  });
});
