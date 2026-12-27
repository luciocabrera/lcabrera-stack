// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type {
  FieldNode,
  FormMode,
  SelectFieldDef,
} from '#ui/components/Form/Form.types';

import { FormProvider, useGetFieldValue } from '#ui/components/Form/contexts';
import { Form } from '#ui/components/Form/Form.component';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import { SelectField } from './SelectField.component';

type Values = { readonly colors: string[]; readonly country: string };

const OPTIONS = [
  { label: 'Alpha', value: 'alpha' },
  { label: 'Bravo', value: 'bravo' },
] as const;

const OPTIONS_WITH_EMPTY = [
  { label: 'Whoever is free', value: '' },
  ...OPTIONS,
] as const;

const ValueProbe = ({ accessor }: { readonly accessor: keyof Values }) => {
  const value = useGetFieldValue<Values>(accessor);

  return <output>{JSON.stringify(value) ?? ''}</output>;
};

type RenderSelectFieldArgs = {
  readonly field: SelectFieldDef<Values>;
  readonly initialValues?: Partial<Values>;
  readonly mode?: FormMode;
};

const renderSelectField = ({
  field,
  initialValues,
  mode = 'create',
}: RenderSelectFieldArgs) =>
  render(
    <FormProvider<Values>
      cancelTo='/'
      fields={[field]}
      initialValues={initialValues}
      mode={mode}
    >
      <SelectField<Values> field={field} />
      <ValueProbe accessor={field.accessor} />
    </FormProvider>,
  );

type BookingValues = { readonly name: string; readonly person: string };

const createBookingForm = (isRequired: boolean) => {
  const fields: readonly FieldNode<BookingValues>[] = [
    { accessor: 'name', label: 'Name', type: 'text' },
    {
      accessor: 'person',
      clientValidation: { required: isRequired },
      label: 'Person',
      options: OPTIONS_WITH_EMPTY,
      type: 'select',
    },
  ];
  const form = <Form<BookingValues> fields={fields} mode='create' />;
  const Stub = createRoutesStub([{ Component: () => form, path: '/' }]);

  return <Stub />;
};

const readBooking = () => {
  const data = new FormData(document.querySelector('form') as HTMLFormElement);

  return { name: data.getAll('name'), person: data.getAll('person') };
};

const hiddenInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>('input[type="hidden"]'),
];

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect() {}

      public observe() {}

      public unobserve() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
  document.body.replaceChildren();
});

describe('SelectField', () => {
  it('renders a labelled select trigger and no hidden inputs when nothing is selected', () => {
    renderSelectField({
      field: {
        accessor: 'country',
        label: 'Country',
        options: OPTIONS,
        type: 'select',
      },
    });

    expect(screen.getByText('Country')).not.toBeNull();
    expect(hiddenInputs()).toHaveLength(0);
  });

  it('mirrors an initial single-mode selection into one hidden input under the accessor name', () => {
    renderSelectField({
      field: {
        accessor: 'country',
        label: 'Country',
        options: OPTIONS,
        type: 'select',
      },
      initialValues: { country: 'bravo' },
    });

    const inputs = hiddenInputs();
    expect(inputs).toHaveLength(1);
    expect(inputs[0]?.name).toBe('country');
    expect(inputs[0]?.value).toBe('bravo');
  });

  it('mirrors an initial multi-mode selection into one hidden input per value', () => {
    renderSelectField({
      field: {
        accessor: 'colors',
        label: 'Colors',
        mode: 'multi',
        options: OPTIONS,
        type: 'select',
      },
      initialValues: { colors: ['alpha', 'bravo'] },
    });

    const inputs = hiddenInputs();
    expect(inputs).toHaveLength(2);
    expect(inputs.every((input) => input.name === 'colors')).toBe(true);
    expect(inputs.map((input) => input.value)).toEqual(['alpha', 'bravo']);
  });

  it('stores the picked option (not an array) in single mode', () => {
    renderSelectField({
      field: {
        accessor: 'country',
        label: 'Country',
        options: OPTIONS,
        type: 'select',
      },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Country' }));
    fireEvent.click(screen.getByRole('option', { name: 'Alpha' }));

    expect(screen.getByRole('status').textContent).toBe('"alpha"');
    expect(hiddenInputs().map((input) => input.value)).toEqual(['alpha']);
  });

  it.each([{ country: '' }, undefined])(
    'shows and posts the option with an empty value for the initial values %j',
    (initialValues) => {
      renderSelectField({
        field: {
          accessor: 'country',
          label: 'Country',
          options: OPTIONS_WITH_EMPTY,
          placeholder: 'Pick one',
          type: 'select',
        },
        initialValues,
      });

      expect(screen.getByRole('button').textContent).toBe('Whoever is free');
      expect(
        hiddenInputs().map(({ name, value }) => [name, value]),
      ).toStrictEqual([['country', '']]);
    },
  );

  it.each([{ country: '' }, undefined])(
    'shows the placeholder and posts nothing without such an option for the initial values %j',
    (initialValues) => {
      renderSelectField({
        field: {
          accessor: 'country',
          label: 'Country',
          options: OPTIONS,
          placeholder: 'Pick one',
          type: 'select',
        },
        initialValues,
      });

      expect(screen.getByRole('button').textContent).toBe('Pick one');
      expect(hiddenInputs()).toHaveLength(0);
    },
  );

  it('moves between the option with an empty value and another one', () => {
    renderSelectField({
      field: {
        accessor: 'country',
        label: 'Country',
        options: OPTIONS_WITH_EMPTY,
        type: 'select',
      },
      initialValues: { country: 'alpha' },
    });
    const trigger = screen.getByRole('button', { name: 'Country' });

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: 'Whoever is free' }));

    expect(trigger.textContent).toBe('Whoever is free');
    expect(screen.getByRole('status').textContent).toBe('""');
    expect(hiddenInputs().map((input) => input.value)).toEqual(['']);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: 'Bravo' }));

    expect(trigger.textContent).toBe('Bravo');
    expect(hiddenInputs().map((input) => input.value)).toEqual(['bravo']);
  });

  it('stores the full array of picks in multi mode', () => {
    renderSelectField({
      field: {
        accessor: 'colors',
        label: 'Colors',
        mode: 'multi',
        options: OPTIONS,
        type: 'select',
      },
      initialValues: { colors: ['alpha'] },
    });

    const trigger = document.querySelector('[aria-haspopup="listbox"]');
    if (trigger === null) {
      throw new Error('Expected the select trigger to exist');
    }

    fireEvent.click(trigger);

    fireEvent.click(screen.getByRole('option', { name: 'Bravo' }));

    expect(screen.getByRole('status').textContent).toBe('["alpha","bravo"]');
  });

  it('disables the trigger in view mode', () => {
    renderSelectField({
      field: {
        accessor: 'country',
        label: 'Country',
        options: OPTIONS,
        type: 'select',
      },
      initialValues: { country: 'alpha' },
      mode: 'view',
    });

    expect(screen.getByRole('button').hasAttribute('disabled')).toBe(true);
  });
});

describe('SelectField with an empty value in a Form', () => {
  it('posts the empty value once from the served form and after early input is taken over', () => {
    const tree = createBookingForm(false);
    const container = renderServerMarkup(tree);

    expect(readBooking()).toStrictEqual({ name: [''], person: [''] });
    expect(screen.getByText('Whoever is free')).toBeTruthy();

    screen.getByLabelText<HTMLInputElement>('Name').value = 'Ada';

    const onRecoverableError = vi.fn();
    render(tree, { container, hydrate: true, onRecoverableError });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(readBooking()).toStrictEqual({ name: ['Ada'], person: [''] });

    const trigger = screen.getByRole('button', { name: 'Person' });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: 'Alpha' }));

    expect(readBooking()).toStrictEqual({ name: ['Ada'], person: ['alpha'] });

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: 'Whoever is free' }));

    expect(trigger.textContent).toBe('Whoever is free');
    expect(readBooking()).toStrictEqual({ name: ['Ada'], person: [''] });
  });

  it('reports a required select with an empty value as empty', () => {
    render(createBookingForm(true));

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    expect(screen.getByRole('alert').textContent).toBe('Person is required.');
  });
});
