// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type {
  CurrencyFieldDef,
  FormMode,
} from '#ui/components/Form/Form.types';

import { FormProvider, useGetFieldValue } from '#ui/components/Form/contexts';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

import { CurrencyField } from './CurrencyField.component';

afterEach(() => {
  cleanup();
});

type Values = { readonly total: number };

const ValueProbe = () => {
  const value = useGetFieldValue<Values>('total');

  return <output>{`${typeof value}:${String(value)}`}</output>;
};

type RenderCurrencyFieldArgs = {
  readonly field: CurrencyFieldDef<Values>;
  readonly initialValues?: Partial<Values>;
  readonly locale?: string;
  readonly mode?: FormMode;
};

const renderCurrencyField = ({
  field,
  initialValues,
  locale,
  mode = 'create',
}: RenderCurrencyFieldArgs) => {
  return render(
    <TranslationsProvider locale={locale}>
      <FormProvider<Values>
        cancelTo='/'
        fields={[field]}
        initialValues={initialValues}
        mode={mode}
      >
        <CurrencyField<Values> field={field} />
        <ValueProbe />
      </FormProvider>
    </TranslationsProvider>,
  );
};

const EURO_FIELD: CurrencyFieldDef<Values> = {
  accessor: 'total',
  currency: 'EUR',
  label: 'Total',
  type: 'currency',
};

const getTotalInput = () => screen.getByLabelText<HTMLInputElement>(/Total/);

describe('CurrencyField', () => {
  it('renders autocomplete off', () => {
    renderCurrencyField({ field: EURO_FIELD });

    expect(screen.getByLabelText(/Total/).getAttribute('autocomplete')).toBe(
      'off',
    );
  });

  it('renders a text input with a decimal keypad and a currency symbol', () => {
    renderCurrencyField({
      field: { accessor: 'total', label: 'Total', type: 'currency' },
    });

    const input = getTotalInput();
    expect(input.type).toBe('text');
    expect(input.inputMode).toBe('decimal');
    expect(screen.getByText('$')).not.toBeNull();
  });

  it('shows the symbol for the configured currency code', () => {
    renderCurrencyField({
      field: {
        accessor: 'total',
        currency: 'EUR',
        label: 'Total',
        type: 'currency',
      },
    });

    expect(screen.getByText('€')).not.toBeNull();
  });

  it('stores a typed entry as a number, not the raw input string', () => {
    renderCurrencyField({
      field: { accessor: 'total', label: 'Total', type: 'currency' },
    });

    fireEvent.change(getTotalInput(), { target: { value: '99.5' } });

    expect(screen.getByRole('status').textContent).toBe('number:99.5');
  });

  it('stringifies an initial numeric value', () => {
    renderCurrencyField({
      field: { accessor: 'total', label: 'Total', type: 'currency' },
      initialValues: { total: 42 },
    });

    expect(getTotalInput().value).toBe('42');
  });

  it.each([
    { expected: 'number:45.5', text: '45,5' },
    { expected: 'number:45.5', text: '45,50' },
    { expected: 'number:1234.5', text: '1234,5' },
  ])('stores "$text" typed in Spanish as $expected', ({ expected, text }) => {
    renderCurrencyField({ field: EURO_FIELD, locale: 'es' });

    fireEvent.change(getTotalInput(), { target: { value: text } });

    expect(screen.getByRole('status').textContent).toBe(expected);
    expect(getTotalInput().value).toBe(text);
  });

  it.each(['45.5', '1.234,5', 'abc'])(
    'stores "%s" typed in Spanish as no number, keeping the text',
    (text) => {
      renderCurrencyField({ field: EURO_FIELD, locale: 'es' });

      fireEvent.change(getTotalInput(), { target: { value: text } });

      expect(screen.getByRole('status').textContent).toBe('number:NaN');
      expect(getTotalInput().value).toBe(text);
    },
  );

  it('writes an initial value with the decimal comma of Spanish', () => {
    renderCurrencyField({
      field: EURO_FIELD,
      initialValues: { total: 42.5 },
      locale: 'es',
    });

    expect(getTotalInput().value).toBe('42,5');
  });

  it('rewrites the value when the stored number changes underneath the text', () => {
    const { rerender } = renderCurrencyField({
      field: EURO_FIELD,
      locale: 'es',
    });

    fireEvent.change(getTotalInput(), { target: { value: '45,5' } });

    rerender(
      <TranslationsProvider locale='en-US'>
        <FormProvider<Values> cancelTo='/' fields={[EURO_FIELD]} mode='create'>
          <CurrencyField<Values> field={EURO_FIELD} />
          <ValueProbe />
        </FormProvider>
      </TranslationsProvider>,
    );

    expect(screen.getByRole('status').textContent).toBe('number:45.5');
    expect(getTotalInput().value).toBe('45.5');
  });
});
