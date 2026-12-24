// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';

type Values = { readonly english: string; readonly spanish: string };

const onSelectedTabChange = vi.fn<(label: string) => void>();

const getFields = (selectedTab?: string): readonly FieldNode<Values>[] => [
  {
    onSelectedTabChange,
    selectedTab,
    tabs: [
      {
        badge: <span>ready</span>,
        fields: [
          {
            accessor: 'english',
            clientValidation: {
              message: 'Write the English title',
              required: true,
            },
            label: 'English title',
            type: 'text',
          },
        ],
        label: 'English',
      },
      {
        fields: [
          {
            accessor: 'spanish',
            clientValidation: {
              message: 'Write the Spanish title',
              required: true,
            },
            label: 'Spanish title',
            type: 'text',
          },
        ],
        label: 'Spanish',
      },
    ],
    type: 'tab',
  },
];

const OwnTabForm = () => (
  <Form<Values> fields={getFields()} mode='create' submitLabel='Send' />
);

const ChosenTabForm = () => {
  const [selectedTab, setSelectedTab] = useState('English');

  onSelectedTabChange.mockImplementation(setSelectedTab);

  return (
    <>
      <button
        onClick={() => {
          setSelectedTab('Spanish');
        }}
        type='button'
      >
        Open Spanish
      </button>
      <Form<Values>
        fields={getFields(selectedTab)}
        mode='create'
        submitLabel='Send'
      />
    </>
  );
};

const renderForm = (Component: () => React.ReactNode) => {
  const Stub = createRoutesStub([{ Component, path: '/' }]);

  render(<Stub />);
};

const getTab = (name: RegExp | string) => screen.getByRole('tab', { name });

const isOpen = (name: RegExp | string) =>
  getTab(name).getAttribute('aria-selected') === 'true';

type TypeArgs = {
  readonly label: RegExp;
  readonly value: string;
};

const type = ({ label, value }: TypeArgs) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

const submit = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
};

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('a Form tab badge', () => {
  it('shows after the label and is read with it', () => {
    renderForm(OwnTabForm);

    expect(getTab('English ready').textContent).toBe('English ready');
    expect(getTab('Spanish').textContent).toBe('Spanish');
  });
});

describe('a Form tab node without selectedTab', () => {
  it('reports the tab the person picks', () => {
    renderForm(OwnTabForm);
    fireEvent.click(getTab('Spanish'));

    expect(isOpen('Spanish')).toBe(true);
    expect(onSelectedTabChange).toHaveBeenCalledOnce();
    expect(onSelectedTabChange).toHaveBeenCalledWith('Spanish');
  });

  it('reports nothing for a click on the open tab', () => {
    renderForm(OwnTabForm);
    fireEvent.click(getTab(/^English/));

    expect(onSelectedTabChange).not.toHaveBeenCalled();
  });

  it('opens and reports the tab of the first invalid field after a failed submit', () => {
    renderForm(OwnTabForm);
    type({ label: /^English title/, value: 'Notes' });
    submit();

    expect(isOpen('Spanish')).toBe(true);
    expect(document.activeElement).toBe(
      screen.getByLabelText(/^Spanish title/),
    );
    expect(onSelectedTabChange).toHaveBeenCalledOnce();
    expect(onSelectedTabChange).toHaveBeenCalledWith('Spanish');
  });

  it('does not report the tab the person already opened', () => {
    renderForm(OwnTabForm);
    type({ label: /^English title/, value: 'Notes' });
    fireEvent.click(getTab('Spanish'));
    submit();

    expect(document.activeElement).toBe(
      screen.getByLabelText(/^Spanish title/),
    );
    expect(onSelectedTabChange).toHaveBeenCalledOnce();
  });

  it('does not report a tab that is already open', () => {
    renderForm(OwnTabForm);
    submit();

    expect(isOpen(/^English/)).toBe(true);
    expect(document.activeElement).toBe(
      screen.getByLabelText(/^English title/),
    );
    expect(onSelectedTabChange).not.toHaveBeenCalled();
  });
});

describe('a Form tab node with selectedTab', () => {
  it('opens the tab it names, and the next one it is given', () => {
    renderForm(ChosenTabForm);

    expect(isOpen(/^English/)).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Open Spanish' }));

    expect(isOpen('Spanish')).toBe(true);
    expect(onSelectedTabChange).not.toHaveBeenCalled();
  });

  it('reports the tab the person picks', () => {
    renderForm(ChosenTabForm);
    fireEvent.click(getTab('Spanish'));

    expect(onSelectedTabChange).toHaveBeenCalledOnce();
    expect(onSelectedTabChange).toHaveBeenCalledWith('Spanish');
    expect(isOpen('Spanish')).toBe(true);
  });

  it('asks for the tab of the first invalid field, whose field then takes the focus', () => {
    renderForm(ChosenTabForm);
    type({ label: /^English title/, value: 'Notes' });
    submit();

    expect(onSelectedTabChange).toHaveBeenCalledOnce();
    expect(onSelectedTabChange).toHaveBeenCalledWith('Spanish');
    expect(isOpen('Spanish')).toBe(true);
    expect(document.activeElement).toBe(
      screen.getByLabelText(/^Spanish title/),
    );
  });
});

describe('a Form tab node type', () => {
  it('asks for onSelectedTabChange along with selectedTab', () => {
    expectTypeOf<{
      readonly selectedTab: string;
      readonly tabs: [];
      readonly type: 'tab';
    }>().not.toExtend<FieldNode<Values>>();
    expectTypeOf<{
      readonly onSelectedTabChange: (label: string) => void;
      readonly selectedTab: string;
      readonly tabs: [];
      readonly type: 'tab';
    }>().toExtend<FieldNode<Values>>();
  });
});
