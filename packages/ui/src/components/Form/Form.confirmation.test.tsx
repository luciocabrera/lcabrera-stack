// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createContext, use } from 'react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { ConfirmationSetting } from '#ui/contexts/ConfirmationContext';

import { ConfirmationProvider } from '#ui/contexts/ConfirmationContext';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import type { FieldNode, FormConfirmation, FormProps } from './Form.types';

import { Form } from './Form.component';

type Values = { readonly title: string };

const FIELDS: readonly FieldNode<Values>[] = [
  {
    accessor: 'title',
    clientValidation: { required: true },
    label: 'Title',
    type: 'text',
  },
];

const QUESTION: FormConfirmation = {
  cancelLabel: 'Not yet',
  confirmLabel: 'Send now',
  description: 'Everyone gets a copy.',
  kind: 'message',
  title: 'Send it?',
};

const sent = vi.fn();
const toConfirmation =
  vi.fn<NonNullable<FormProps<Values>['toConfirmation']>>();

const action = async ({ request }: { readonly request: Request }) => {
  const formData = await request.formData();

  formData.delete('formId');
  sent(Object.fromEntries(formData));

  return { ok: true };
};

const SettingContext = createContext<ConfirmationSetting | undefined>(
  undefined,
);

const Page = () => (
  <ConfirmationProvider setting={use(SettingContext)}>
    <Form<Values>
      fields={FIELDS}
      initialValues={{ title: 'Draft' }}
      mode='create'
      toConfirmation={toConfirmation}
    >
      <button name='intent' type='submit' value='copy'>
        Send a copy
      </button>
    </Form>
  </ConfirmationProvider>
);

const Stub = createRoutesStub([{ action, Component: Page, path: '/' }]);

const renderForm = (setting?: ConfirmationSetting) =>
  render(
    <SettingContext value={setting}>
      <Stub />
    </SettingContext>,
  );

const click = (name: string) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

const type = (value: string) => {
  fireEvent.change(screen.getByRole('textbox'), { target: { value } });
};

const isDialogOpen = () =>
  [...document.querySelectorAll('dialog')].some((dialog) => dialog.open);

beforeEach(() => {
  mockDialogElement();
  toConfirmation.mockReturnValue(QUESTION);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Form confirmation', () => {
  it('asks with the values, then sends the form with the button pressed', async () => {
    renderForm();
    type('Final');

    click('Send a copy');

    expect(toConfirmation).toHaveBeenCalledExactlyOnceWith({ title: 'Final' });
    expect(isDialogOpen()).toBe(true);
    expect(screen.getByText('Send it?')).toBeTruthy();
    expect(screen.getByText('Everyone gets a copy.')).toBeTruthy();
    expect(sent).not.toHaveBeenCalled();

    click('Send now');

    await waitFor(() => {
      expect(sent).toHaveBeenCalledExactlyOnceWith({
        intent: 'copy',
        title: 'Final',
      });
    });
    expect(isDialogOpen()).toBe(false);
    expect(toConfirmation).toHaveBeenCalledTimes(1);
  });

  it('asks again on the next submit', async () => {
    renderForm();
    click('Send a copy');
    click('Send now');
    await waitFor(() => {
      expect(sent).toHaveBeenCalledTimes(1);
    });

    click('Send a copy');

    expect(isDialogOpen()).toBe(true);
    expect(toConfirmation).toHaveBeenCalledTimes(2);
  });

  it('sends nothing and keeps the values when cancelled', () => {
    renderForm();
    type('Final');
    click('Send a copy');

    click('Not yet');

    expect(isDialogOpen()).toBe(false);
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('Final');
    expect(sent).not.toHaveBeenCalled();
  });

  it('does not ask while a value is invalid', () => {
    renderForm();
    type('');

    click('Send a copy');

    expect(toConfirmation).not.toHaveBeenCalled();
    expect(isDialogOpen()).toBe(false);
    expect(sent).not.toHaveBeenCalled();
  });

  it.each([
    {
      name: 'the setting does not ask for its kind',
      question: QUESTION,
      setting: { message: false },
    },
    { name: 'there is no question', question: undefined, setting: undefined },
  ])('sends at once when $name', async ({ question, setting }) => {
    toConfirmation.mockReturnValue(question);
    renderForm(setting);

    click('Send a copy');

    expect(isDialogOpen()).toBe(false);
    await waitFor(() => {
      expect(sent).toHaveBeenCalledExactlyOnceWith({
        intent: 'copy',
        title: 'Draft',
      });
    });
  });
});
