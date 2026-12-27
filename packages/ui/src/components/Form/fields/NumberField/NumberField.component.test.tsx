// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type {
  FieldErrors,
  FormMode,
  NumberFieldDef,
} from '#ui/components/Form/Form.types';

import { FormProvider, useGetFieldValue } from '#ui/components/Form/contexts';
import { useGetIsFormDirty } from '#ui/components/Form/contexts/FormContext/selectors/useGetIsFormDirty.hook';
import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';

import { NumberField } from './NumberField.component';

afterEach(() => {
  cleanup();
});

type RenderNumberFieldArgs = {
  readonly field: NumberFieldDef<Values>;
  readonly initialValues?: Partial<Values>;
  readonly mode?: FormMode;
  readonly registerField?: boolean;
  readonly serverErrors?: FieldErrors<Values>;
};

type Values = { readonly amount: number; readonly quantity: number };

const ValueProbe = ({ accessor }: { readonly accessor: keyof Values }) => {
  const value = useGetFieldValue<Values>(accessor);

  return <output>{`${typeof value}:${String(value)}`}</output>;
};

const DirtyProbe = () => {
  const isDirty = useGetIsFormDirty<Values>(['amount']);

  return <p data-testid='dirty'>{String(isDirty)}</p>;
};

const renderNumberField = ({
  field,
  initialValues,
  mode = 'create',
  registerField = true,
  serverErrors,
}: RenderNumberFieldArgs) => {
  return render(
    <FormProvider<Values>
      cancelTo='/'
      fields={registerField ? [field] : []}
      initialValues={initialValues}
      mode={mode}
      serverErrors={serverErrors}
    >
      <NumberField<Values> field={field} />
      <ValueProbe accessor={field.accessor} />
    </FormProvider>,
  );
};

const getAmountInput = () => screen.getByLabelText<HTMLInputElement>(/Amount/);

describe('NumberField', () => {
  it('renders a labelled text input that asks for a decimal keypad', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
    });

    const input = getAmountInput();
    expect(input.type).toBe('text');
    expect(input.inputMode).toBe('decimal');
  });

  it('posts the stored number through a hidden input named by the accessor', () => {
    const { container } = renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
    });

    fireEvent.change(getAmountInput(), { target: { value: '45.5' } });

    expect(getAmountInput().name).toBe('');
    expect(
      container.querySelector<HTMLInputElement>('input[type="hidden"]'),
    ).toMatchObject({ name: 'amount', value: '45.5' });
  });

  it.each([
    { stored: 'number:42', typed: '42' },
    { stored: 'number:45.5', typed: '45.50' },
    { stored: 'number:NaN', typed: '45,5' },
  ])(
    'stores "$typed" as $stored and keeps the text as typed',
    ({ stored, typed }) => {
      renderNumberField({
        field: { accessor: 'amount', label: 'Amount', type: 'number' },
      });

      fireEvent.change(getAmountInput(), { target: { value: typed } });

      expect(screen.getByRole('status').textContent).toBe(stored);
      expect(getAmountInput().value).toBe(typed);
    },
  );

  it('renders the default value as an empty input', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
    });

    expect(getAmountInput().value).toBe('');
  });

  it('renders an undefined store value as an empty input', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
      registerField: false,
    });

    expect(screen.getByRole('status').textContent).toBe('undefined:undefined');
    expect(getAmountInput().value).toBe('');
  });

  it.each([
    { amount: 42, expected: '42' },
    { amount: 0, expected: '0' },
  ])('renders an initial $amount as "$expected"', ({ amount, expected }) => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
      initialValues: { amount },
    });

    expect(getAmountInput().value).toBe(expected);
  });

  it('stores undefined when the input is cleared', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
      initialValues: { amount: 42 },
    });

    fireEvent.change(getAmountInput(), { target: { value: '' } });

    expect(screen.getByRole('status').textContent).toBe('undefined:undefined');
    expect(getAmountInput().value).toBe('');
  });

  it('marks the input required and flags the label when required', () => {
    renderNumberField({
      field: {
        accessor: 'amount',
        clientValidation: { required: true },
        label: 'Amount',
        type: 'number',
      },
    });

    expect(getAmountInput().required).toBe(true);
    expect(screen.getByText('*', { exact: false })).not.toBeNull();
  });

  it('leaves the input optional when required is not set', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
    });

    expect(getAmountInput().required).toBe(false);
  });

  it('renders the placeholder when provided', () => {
    renderNumberField({
      field: {
        accessor: 'amount',
        label: 'Amount',
        placeholder: 'e.g. 100',
        type: 'number',
      },
    });

    expect(getAmountInput().placeholder).toBe('e.g. 100');
  });

  it('renders the description when there is no error', () => {
    renderNumberField({
      field: {
        accessor: 'amount',
        description: 'Total in euros',
        label: 'Amount',
        type: 'number',
      },
    });

    expect(screen.getByText('Total in euros')).not.toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('replaces the description with the error alert when the field has an error', () => {
    renderNumberField({
      field: {
        accessor: 'amount',
        description: 'Total in euros',
        label: 'Amount',
        type: 'number',
      },
      serverErrors: { amount: 'Amount is too large.' },
    });

    expect(screen.getByRole('alert').textContent).toBe('Amount is too large.');
    expect(screen.queryByText('Total in euros')).toBeNull();
  });

  it('disables the input in view mode', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
      mode: 'view',
    });

    expect(getAmountInput().disabled).toBe(true);
  });

  it('disables the input when the field definition is disabled', () => {
    renderNumberField({
      field: {
        accessor: 'amount',
        disabled: true,
        label: 'Amount',
        type: 'number',
      },
    });

    expect(getAmountInput().disabled).toBe(true);
  });

  it('keeps the input enabled in create mode for an enabled field', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
    });

    expect(getAmountInput().disabled).toBe(false);
  });

  it('opts the input out of browser autofill and password managers', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
    });

    const input = getAmountInput();

    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(Object.fromEntries(Object.entries(input.dataset))).toStrictEqual({
      '1pIgnore': 'true',
      bwignore: 'true',
      formType: 'other',
      lpignore: 'true',
    });
  });

  it('styles the input with the shared Form input token set', () => {
    renderNumberField({
      field: { accessor: 'amount', label: 'Amount', type: 'number' },
    });

    const inputClassName = stylex.props(formInputStyles.input).className ?? '';
    expect(inputClassName.length).toBeGreaterThan(0);

    const rendered = getAmountInput().className;
    const hasFormInputStyles = inputClassName
      .split(' ')
      .every((cls) => rendered.includes(cls));
    expect(hasFormInputStyles).toBe(true);
  });

  it('leaves the form pristine when a number is typed and then cleared', () => {
    const field: NumberFieldDef<Values> = {
      accessor: 'amount',
      label: 'Amount',
      type: 'number',
    };

    render(
      <FormProvider<Values> cancelTo='/' fields={[field]} mode='create'>
        <NumberField<Values> field={field} />
        <DirtyProbe />
      </FormProvider>,
    );

    expect(screen.getByTestId('dirty').textContent).toBe('false');

    fireEvent.change(getAmountInput(), { target: { value: '42' } });
    expect(screen.getByTestId('dirty').textContent).toBe('true');

    fireEvent.change(getAmountInput(), { target: { value: '' } });
    expect(screen.getByTestId('dirty').textContent).toBe('false');
  });
});
