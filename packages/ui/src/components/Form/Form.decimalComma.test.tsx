// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TranslationOverrides } from '#ui/contexts/TranslationsContext';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';

type Action = (args: { readonly request: Request }) => unknown;

type FillAndSaveArgs = {
  readonly language: Language;
  readonly price: string;
};

type Language = keyof typeof PRICE_FORMS;

type PriceFormProps = {
  readonly locale?: string;
  readonly translations?: TranslationOverrides;
};

type StubArgs = {
  readonly action?: Action;
  readonly language: Language;
};

type Values = { readonly price: number; readonly quantity: number };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'price', currency: 'EUR', label: 'Price', type: 'currency' },
  { accessor: 'quantity', label: 'Quantity', type: 'number' },
];

const SPANISH: TranslationOverrides = {
  form: { notANumber: (field) => `${field} no es un número.` },
};

const PriceForm = ({ locale, translations }: PriceFormProps) => (
  <TranslationsProvider locale={locale} translations={translations}>
    <Form<Values> fields={FIELDS} mode='create' submitLabel='Save' />
  </TranslationsProvider>
);

const EnglishPriceForm = () => <PriceForm />;
const SpanishPriceForm = () => <PriceForm locale='es' />;
const TranslatedPriceForm = () => (
  <PriceForm locale='es' translations={SPANISH} />
);

const PRICE_FORMS = {
  en: EnglishPriceForm,
  es: SpanishPriceForm,
  translated: TranslatedPriceForm,
};

const readFields = (formData: FormData) => ({
  price: formData.getAll('price'),
  quantity: formData.getAll('quantity'),
});

const readPosted = async (action: ReturnType<typeof vi.fn<Action>>) => {
  await waitFor(() => {
    expect(action).toHaveBeenCalledTimes(1);
  });
  const formData = await action.mock.calls[0]?.[0].request.formData();

  return readFields(formData ?? new FormData());
};

const createStub = ({ action = () => ({}), language }: StubArgs) =>
  createRoutesStub([
    {
      action,
      Component: PRICE_FORMS[language],
      HydrateFallback: () => undefined,
      path: '/',
    },
  ]);

const getInput = (name: string) =>
  screen.getByRole<HTMLInputElement>('textbox', { name });

const fillAndSave = async ({ language, price }: FillAndSaveArgs) => {
  const action = vi.fn<Action>(() => ({}));
  const Stub = createStub({ action, language });
  render(<Stub />);

  fireEvent.change(await screen.findByRole('textbox', { name: 'Price' }), {
    target: { value: price },
  });
  fireEvent.change(getInput('Quantity'), { target: { value: '3' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));

  return action;
};

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

describe('Form with a decimal comma', () => {
  it('saves 45,5 typed in Spanish as 45.5', async () => {
    const action = await fillAndSave({ language: 'es', price: '45,5' });

    expect(await readPosted(action)).toStrictEqual({
      price: ['45.5'],
      quantity: ['3'],
    });
    expect(getInput('Price').value).toBe('45,5');
  });

  it('saves 45.5 typed in English as 45.5', async () => {
    const action = await fillAndSave({ language: 'en', price: '45.5' });

    expect(await readPosted(action)).toStrictEqual({
      price: ['45.5'],
      quantity: ['3'],
    });
  });

  it.each([
    { language: 'es', price: 'abc' },
    { language: 'es', price: '1.234,5' },
    { language: 'en', price: '45,5' },
  ] as const)(
    'shows an error for "$price" in $language and saves nothing',
    async (args) => {
      const action = await fillAndSave(args);
      const alert = await screen.findByRole('alert');

      expect(alert.textContent).toBe('Price is not a number.');
      expect(getInput('Price').value).toBe(args.price);
      expect(action).not.toHaveBeenCalled();
    },
  );

  it('takes the error text from the translations of the app', async () => {
    const action = await fillAndSave({ language: 'translated', price: 'abc' });
    const alert = await screen.findByRole('alert');

    expect(alert.textContent).toBe('Price no es un número.');
    expect(action).not.toHaveBeenCalled();
  });

  it('posts the typed text from the server markup alone', () => {
    const Stub = createStub({ language: 'es' });
    const form = renderServerMarkup(<Stub />).querySelector('form');

    getInput('Price').value = '45,5';

    expect(readFields(new FormData(form ?? undefined))).toStrictEqual({
      price: ['45,5'],
      quantity: [''],
    });
  });

  it('posts the number once hydrated, with no hydration error', async () => {
    const Stub = createStub({ language: 'es' });
    const tree = <Stub />;
    const container = renderServerMarkup(tree);
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    fireEvent.change(getInput('Price'), { target: { value: '45,5' } });
    const form = container.querySelector('form') ?? undefined;

    expect(readFields(new FormData(form))).toStrictEqual({
      price: ['45.5'],
      quantity: [''],
    });
    expect(onRecoverableError).not.toHaveBeenCalled();
    unmount();
  });
});
