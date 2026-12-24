// @vitest-environment jsdom

import type { SubmitEvent as ReactSubmitEvent } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import { ConfirmDialog } from './ConfirmDialog.component';

const dialogMocksRef: { current: { readonly restoreMockDialog: () => void } } =
  {
    current: { restoreMockDialog: () => {} },
  };

afterEach(() => {
  dialogMocksRef.current.restoreMockDialog();
  cleanup();
});

beforeEach(() => {
  const setup = mockDialogElement(false);
  dialogMocksRef.current = { restoreMockDialog: setup.restore };
});

const defaultProps = {
  isOpen: true,
  onCancel: vi.fn(),
  onConfirm: vi.fn(),
  title: 'Discard changes?',
};

const ClosingOnConfirmHarness = ({
  onSubmit,
}: {
  readonly onSubmit: (event: ReactSubmitEvent<HTMLFormElement>) => void;
}) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <form onSubmit={onSubmit}>
      <ConfirmDialog
        {...defaultProps}
        isOpen={isOpen}
        onConfirm={() => {
          setIsOpen(false);
        }}
        submit={{ name: 'intent', value: 'delete' }}
      />
    </form>
  );
};

describe('ConfirmDialog', () => {
  it('renders the title and optional description', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        description='You have unsaved changes.'
      />,
    );

    expect(
      screen.getByRole('heading', { hidden: true, name: 'Discard changes?' }),
    ).not.toBeNull();
    expect(screen.getByText('You have unsaved changes.')).not.toBeNull();
  });

  it('calls onConfirm when the confirm button is clicked', () => {
    const onConfirm = vi.fn();
    render(<ConfirmDialog {...defaultProps} onConfirm={onConfirm} />);

    fireEvent.click(
      screen.getByRole('button', { hidden: true, name: 'Confirm' }),
    );

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when the cancel button is clicked', () => {
    const onCancel = vi.fn();
    render(<ConfirmDialog {...defaultProps} onCancel={onCancel} />);

    fireEvent.click(
      screen.getByRole('button', { hidden: true, name: 'Cancel' }),
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('supports custom confirm/cancel labels', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        cancelLabel='Keep editing'
        confirmLabel='Discard changes'
      />,
    );

    expect(
      screen.getByRole('button', { hidden: true, name: 'Discard changes' }),
    ).not.toBeNull();
    expect(
      screen.getByRole('button', { hidden: true, name: 'Keep editing' }),
    ).not.toBeNull();
  });

  it('focuses Cancel when it opens, so Enter does not confirm', () => {
    render(<ConfirmDialog {...defaultProps} />);

    expect(document.activeElement).toBe(
      screen.getByRole('button', { hidden: true, name: 'Cancel' }),
    );
  });

  it('renders a plain confirm button that submits nothing by default', () => {
    const onSubmit = vi.fn((event: ReactSubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
    });
    render(
      <form onSubmit={onSubmit}>
        <ConfirmDialog {...defaultProps} description='Plain text.' />
      </form>,
    );

    const confirm = screen.getByRole<HTMLButtonElement>('button', {
      hidden: true,
      name: 'Confirm',
    });
    fireEvent.click(confirm);

    expect(confirm.type).toBe('button');
    expect(confirm.hasAttribute('form')).toBe(false);
    expect(confirm.hasAttribute('name')).toBe(false);
    expect(confirm.hasAttribute('value')).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Plain text.').tagName).toBe('P');
  });

  it('makes the confirm button the submitter of a form outside the dialog', () => {
    const submissions: {
      readonly data: FormData;
      readonly submitter: HTMLElement | null;
    }[] = [];
    const onConfirm = vi.fn();
    render(
      <>
        <form
          id='delete-form'
          onSubmit={(event) => {
            event.preventDefault();
            const { submitter } = event.nativeEvent as SubmitEvent;
            submissions.push({
              data: new FormData(event.currentTarget, submitter),
              submitter,
            });
          }}
        >
          <input name='id' readOnly value='42' />
        </form>
        <ConfirmDialog
          {...defaultProps}
          onConfirm={onConfirm}
          submit={{ form: 'delete-form', name: 'intent', value: 'delete' }}
        />
      </>,
    );

    const confirm = screen.getByRole<HTMLButtonElement>('button', {
      hidden: true,
      name: 'Confirm',
    });
    fireEvent.click(confirm);

    expect(confirm.type).toBe('submit');
    expect(confirm.getAttribute('form')).toBe('delete-form');
    expect(confirm.name).toBe('intent');
    expect(confirm.value).toBe('delete');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(submissions).toHaveLength(1);
    expect(submissions[0]?.submitter).toBe(confirm);
    expect(Object.fromEntries(submissions[0]?.data ?? [])).toStrictEqual({
      id: '42',
      intent: 'delete',
    });
  });

  it('still submits when onConfirm closes the dialog', () => {
    const onSubmit = vi.fn((event: ReactSubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
    });
    render(<ClosingOnConfirmHarness onSubmit={onSubmit} />);

    fireEvent.click(
      screen.getByRole('button', { hidden: true, name: 'Confirm' }),
    );

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(document.querySelector('dialog')?.open).toBe(false);
  });

  it('runs onConfirm before the form submits, so a field it changes is submitted changed', () => {
    const order: string[] = [];
    const submitted: Record<string, FormDataEntryValue>[] = [];
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          order.push('submit');
          submitted.push(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <input defaultValue='typed' name='note' />
        <ConfirmDialog
          {...defaultProps}
          onConfirm={() => {
            order.push('confirm');
            fireEvent.change(screen.getByDisplayValue('typed'), {
              target: { value: 'changed' },
            });
          }}
          submit={{}}
        />
      </form>,
    );

    fireEvent.click(
      screen.getByRole('button', { hidden: true, name: 'Confirm' }),
    );

    expect(order).toStrictEqual(['confirm', 'submit']);
    expect(submitted).toStrictEqual([{ note: 'changed' }]);
  });

  it('describes the dialog with a rich description in a block wrapper', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        description={
          <>
            <p>
              This removes <strong>every</strong> row.
            </p>
            <p>It cannot be undone.</p>
          </>
        }
      />,
    );

    const dialog = screen.getByRole('dialog', { hidden: true });
    const describedBy = dialog.getAttribute('aria-describedby') ?? '';
    const descriptionElement = document.getElementById(describedBy);

    expect(screen.getByText('every').tagName).toBe('STRONG');
    expect(descriptionElement?.tagName).toBe('DIV');
    expect(descriptionElement?.textContent).toBe(
      'This removes every row.It cannot be undone.',
    );
  });

  it('describes the dialog with a string description', () => {
    render(<ConfirmDialog {...defaultProps} description='Plain text.' />);

    const dialog = screen.getByRole('dialog', { hidden: true });

    expect(dialog.getAttribute('aria-describedby')).toBe(
      screen.getByText('Plain text.').id,
    );
  });

  it('leaves the dialog undescribed without a description', () => {
    render(<ConfirmDialog {...defaultProps} />);

    expect(
      screen
        .getByRole('dialog', { hidden: true })
        .hasAttribute('aria-describedby'),
    ).toBe(false);
  });
});
