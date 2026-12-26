// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Activity, useState } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { FieldNode, FormProps } from './Form.types';

import { Form } from './Form.component';

type Values = {
  readonly amount?: number;
  readonly day: string;
  readonly isMember: boolean;
  readonly isNotified: boolean;
  readonly name: string;
  readonly notes: string;
  readonly plan: string;
};

const fields: readonly FieldNode<Values>[] = [
  {
    accessor: 'name',
    clientValidation: { required: true },
    label: 'Name',
    type: 'text',
  },
  { accessor: 'notes', label: 'Notes', type: 'textarea' },
  { accessor: 'amount', label: 'Amount', type: 'number' },
  { accessor: 'day', label: 'Day', type: 'date' },
  { accessor: 'isMember', label: 'Member', type: 'boolean' },
  {
    accessor: 'isNotified',
    label: 'Notified',
    type: 'boolean',
    variant: 'toggle',
  },
  {
    accessor: 'plan',
    label: 'Plan',
    options: [
      { label: 'Basic', value: 'basic' },
      { label: 'Full', value: 'full' },
    ],
    type: 'radio',
  },
];

const UNDATED_FIELDS = fields.filter(
  (field) => !('accessor' in field && field.accessor === 'day'),
);

const GROUPED_FIELDS: readonly FieldNode<Values>[] = [
  { fields, label: 'All', type: 'group' },
];

const UNDATED_VALUES = { isMember: true, name: 'Ada', plan: 'basic' };

const SERVER_ERRORS = {
  isMember: 'Not a member.',
  name: 'Unknown name.',
  plan: 'Sold out.',
};

type ServeArgs = {
  readonly initialValues?: Partial<Values>;
  readonly serverErrors?: FormProps<Values>['serverErrors'];
  readonly typeEarly?: () => void;
};

const textOf = (label: string) =>
  screen.getByLabelText<HTMLInputElement>(label, { exact: false });

const RegroupedForm = () => {
  const [isGrouped, setIsGrouped] = useState(false);

  return (
    <>
      <Form<Values>
        fields={isGrouped ? GROUPED_FIELDS : UNDATED_FIELDS}
        initialValues={UNDATED_VALUES}
        mode='edit'
        serverErrors={SERVER_ERRORS}
      />
      <button
        onClick={() => {
          setIsGrouped(true);
        }}
        type='button'
      >
        Group
      </button>
    </>
  );
};

const NOTES_ONLY = fields.filter(
  (field) => 'accessor' in field && field.accessor === 'notes',
);
const NAME_ONLY = fields.filter(
  (field) => 'accessor' in field && field.accessor === 'name',
);

const SwappedForm = () => {
  const [isSwapped, setIsSwapped] = useState(false);

  return (
    <>
      <Form<Values>
        fields={isSwapped ? NAME_ONLY : NOTES_ONLY}
        initialValues={{ notes: 'Call first' }}
        mode='edit'
      />
      <button
        onClick={() => {
          setIsSwapped(true);
        }}
        type='button'
      >
        Swap
      </button>
    </>
  );
};

const HideableForm = () => {
  const [isHidden, setIsHidden] = useState(false);

  return (
    <>
      <Activity mode={isHidden ? 'hidden' : 'visible'}>
        <Form<Values>
          fields={UNDATED_FIELDS}
          initialValues={{ notes: 'Call first' }}
          mode='edit'
        />
      </Activity>
      <button
        onClick={() => {
          setIsHidden((wasHidden) => !wasHidden);
        }}
        type='button'
      >
        Hide
      </button>
    </>
  );
};

const HideableStub = createRoutesStub([{ Component: HideableForm, path: '/' }]);

const readAlerts = () =>
  screen.getAllByRole('alert').map(({ textContent }) => textContent);

const unmounts: (() => void)[] = [];

const serve = async ({ initialValues, serverErrors, typeEarly }: ServeArgs) => {
  const onValuesChange =
    vi.fn<NonNullable<FormProps<Values>['onValuesChange']>>();
  const form = (
    <Form<Values>
      fields={fields}
      initialValues={initialValues}
      mode='edit'
      onValuesChange={onValuesChange}
      serverErrors={serverErrors}
    />
  );
  const Stub = createRoutesStub([{ Component: () => form, path: '/' }]);
  const container = renderServerMarkup(<Stub />);
  typeEarly?.();

  const { onRecoverableError, unmount } = await hydrateServerMarkup({
    container,
    tree: <Stub />,
  });
  unmounts.push(unmount);

  return { onRecoverableError, onValuesChange };
};

const lastValues = (
  onValuesChange: Awaited<ReturnType<typeof serve>>['onValuesChange'],
) => onValuesChange.mock.lastCall?.[0].values;

afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount();
  cleanup();
});

describe('Form filled in before it hydrates', () => {
  it('keeps what every native field holds, in the page and in its values', async () => {
    const { onRecoverableError, onValuesChange } = await serve({
      typeEarly: () => {
        textOf('Name').value = 'Ada';
        textOf('Notes').value = 'Call first';
        textOf('Amount').value = '45';
        textOf('Day').value = '2027-01-15';
        textOf('Member').checked = true;
        textOf('Notified').checked = true;
        textOf('Full').checked = true;
      },
    });

    expect(lastValues(onValuesChange)).toEqual({
      amount: 45,
      day: '2027-01-15',
      isMember: true,
      isNotified: true,
      name: 'Ada',
      notes: 'Call first',
      plan: 'full',
    });
    expect(textOf('Name').value).toBe('Ada');
    expect(textOf('Notes').value).toBe('Call first');
    expect(textOf('Amount').value).toBe('45');
    expect(textOf('Day').value).toBe('2027-01-15');
    expect(textOf('Member').checked).toBe(true);
    expect(textOf('Notified').checked).toBe(true);
    expect(textOf('Full').checked).toBe(true);
    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it('keeps early text through the change of another field and passes required', async () => {
    await serve({
      typeEarly: () => {
        textOf('Name').value = 'Ada';
      },
    });

    fireEvent.change(textOf('Notes'), { target: { value: 'Later' } });
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    expect(textOf('Name').value).toBe('Ada');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('keeps a served value the reader cleared empty', async () => {
    const { onValuesChange } = await serve({
      initialValues: { isMember: true, name: 'Ada' },
      typeEarly: () => {
        textOf('Name').value = '';
        textOf('Member').checked = false;
      },
    });

    expect(lastValues(onValuesChange)).toMatchObject({
      isMember: false,
      name: '',
    });
  });

  it.each(['Call last', ''])(
    'keeps %j in place of the text a textarea was served with',
    async (text) => {
      const { onRecoverableError, onValuesChange } = await serve({
        initialValues: { notes: 'Call first' },
        typeEarly: () => {
          textOf('Notes').value = text;
        },
      });

      expect(textOf('Notes').value).toBe(text);
      expect(lastValues(onValuesChange)).toMatchObject({ notes: text });
      expect(onRecoverableError).not.toHaveBeenCalled();
    },
  );

  it('leaves the cursor of a textarea where the reader is typing', async () => {
    await serve({
      initialValues: { notes: 'Call first' },
      typeEarly: () => {
        const notes = textOf('Notes');
        notes.value = 'Call me first';
        notes.setSelectionRange(7, 7);
      },
    });

    expect(textOf('Notes').value).toBe('Call me first');
    expect(textOf('Notes').selectionStart).toBe(7);
    expect(textOf('Notes').selectionEnd).toBe(7);
  });

  it('keeps what was typed later when the form is hidden and shown again', async () => {
    const container = renderServerMarkup(<HideableStub />);
    textOf('Notes').value = 'Early';
    const { unmount } = await hydrateServerMarkup({
      container,
      tree: <HideableStub />,
    });
    unmounts.push(unmount);

    expect(textOf('Notes').value).toBe('Early');

    fireEvent.change(textOf('Notes'), { target: { value: 'Later' } });
    fireEvent.click(screen.getByRole('button', { name: 'Hide' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hide' }));

    expect(textOf('Notes').value).toBe('Later');
  });

  it('changes nothing in a form nobody touched', async () => {
    const { onValuesChange } = await serve({
      initialValues: {
        amount: 12.5,
        day: '2027-01-15',
        isMember: true,
        name: 'Ada',
        notes: 'One\r\nTwo',
        plan: 'basic',
      },
    });

    expect(onValuesChange).not.toHaveBeenCalled();
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Accept' })
        .disabled,
    ).toBe(true);
  });

  it('keeps the server errors of the fields nobody touched', async () => {
    await serve({
      initialValues: UNDATED_VALUES,
      serverErrors: SERVER_ERRORS,
    });

    expect(readAlerts()).toEqual([
      'Unknown name.',
      'Not a member.',
      'Sold out.',
    ]);
  });
});

describe('Form whose fields mount again in the browser', () => {
  it('carries no text from a textarea into the field that takes its place', () => {
    const Stub = createRoutesStub([{ Component: SwappedForm, path: '/' }]);
    render(<Stub />);

    fireEvent.click(screen.getByRole('button', { name: 'Swap' }));

    expect(textOf('Name').value).toBe('');
  });

  it('keeps their errors, and mounts a new date empty', () => {
    const Stub = createRoutesStub([{ Component: RegroupedForm, path: '/' }]);
    render(<Stub />);

    fireEvent.click(screen.getByRole('button', { name: 'Group' }));

    expect(readAlerts()).toEqual([
      'Unknown name.',
      'Not a member.',
      'Sold out.',
    ]);
    expect(textOf('Day').value).toBe('');
  });
});
