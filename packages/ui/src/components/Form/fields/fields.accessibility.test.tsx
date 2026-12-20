// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { LeafFieldDef } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';

import { FormField } from '../FormField/FormField.component';

type FieldCase = {
  readonly extra: object;
  readonly name: string;
  readonly role: string;
};

type Values = { readonly subject: string };

const OPTIONS = [{ label: 'Alpha', value: 'alpha' }];

const CASES: readonly FieldCase[] = [
  { extra: { type: 'boolean' }, name: 'checkbox', role: 'checkbox' },
  {
    extra: { type: 'boolean', variant: 'toggle' },
    name: 'toggle',
    role: 'switch',
  },
  { extra: { type: 'currency' }, name: 'currency', role: 'spinbutton' },
  { extra: { type: 'number' }, name: 'number', role: 'spinbutton' },
  {
    extra: { options: OPTIONS, type: 'radio' },
    name: 'radio',
    role: 'radiogroup',
  },
  {
    extra: { options: OPTIONS, type: 'select' },
    name: 'select',
    role: 'button',
  },
  { extra: { type: 'text' }, name: 'text', role: 'textbox' },
  { extra: { type: 'textarea' }, name: 'textarea', role: 'textbox' },
];

type RenderFieldTestArgs = {
  readonly description?: string;
  readonly error?: string;
  readonly extra: object;
};

const renderField = ({ description, error, extra }: RenderFieldTestArgs) => {
  const field = {
    accessor: 'subject',
    description,
    label: 'Subject',
    ...extra,
  } as LeafFieldDef<Values>;

  return render(
    <FormProvider<Values>
      cancelTo='/'
      fields={[field]}
      mode='create'
      serverErrors={error === undefined ? undefined : { subject: error }}
    >
      <FormField<Values> field={field} />
    </FormProvider>,
  );
};

const describedText = (control: Element | null) =>
  (control?.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter((id) => !id.includes('-value-'))
    .map(
      (id) => document.querySelector(`[id="${CSS.escape(id)}"]`)?.textContent,
    )
    .join(' ');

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

describe.each(CASES)('the $name field', ({ extra, role }) => {
  it('is named by its label and described by its description', () => {
    renderField({ description: 'A hint', extra });
    const control = screen.getByRole(role, { name: 'Subject' });

    expect(describedText(control)).toBe('A hint');
    expect(control.getAttribute('aria-invalid')).not.toBe('true');
  });

  it('is invalid and described by its error when there is one', () => {
    renderField({ description: 'A hint', error: 'Pick another.', extra });
    const control = screen.getByRole(role, { name: 'Subject' });

    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(describedText(control)).toBe('Pick another.');
  });

  it('points at nothing without a description or an error', () => {
    renderField({ extra });

    expect(describedText(screen.getByRole(role, { name: 'Subject' }))).toBe('');
  });
});

describe('the date field', () => {
  it('is described by its description, then by its error', () => {
    const extra = { type: 'date' };
    renderField({ description: 'A hint', extra });
    expect(describedText(screen.getByLabelText('Subject'))).toBe('A hint');

    cleanup();
    renderField({ error: 'Pick another.', extra });
    const control = screen.getByLabelText('Subject');

    expect(describedText(control)).toBe('Pick another.');
    expect(control.getAttribute('aria-invalid')).toBe('true');
  });
});

describe('the custom field', () => {
  it('tells its control what describes it', () => {
    const renderControl = vi.fn(() => 'control');
    const extra = { renderField: renderControl, type: 'custom' };

    renderField({ extra });
    expect(renderControl).toHaveBeenLastCalledWith(
      expect.objectContaining({ describedBy: undefined }),
    );

    cleanup();
    renderField({ error: 'Pick another.', extra });

    expect(renderControl).toHaveBeenLastCalledWith(
      expect.objectContaining({
        describedBy: screen.getByRole('alert').id,
        error: 'Pick another.',
      }),
    );
  });
});

describe('the required radio field', () => {
  it('says so on the group', () => {
    renderField({
      extra: {
        clientValidation: { required: true },
        options: OPTIONS,
        type: 'radio',
      },
    });

    expect(
      screen
        .getByRole('radiogroup', { name: /^Subject/ })
        .getAttribute('aria-required'),
    ).toBe('true');
  });
});
