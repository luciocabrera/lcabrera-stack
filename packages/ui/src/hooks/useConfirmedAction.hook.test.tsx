// @vitest-environment jsdom

import type { SubmitEvent } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { ConfirmDialogProps } from '#ui/components/ConfirmDialog/ConfirmDialog.types';
import type { ConfirmationSetting } from '#ui/contexts/ConfirmationContext';

import { ConfirmDialog } from '#ui/components/ConfirmDialog';
import { ConfirmationProvider } from '#ui/contexts/ConfirmationContext';
import { useConfirmedAction } from '#ui/hooks';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

type ActionProps = {
  readonly submit?: NonNullable<ConfirmDialogProps['submit']>;
};

const SUBMIT = { name: 'intent', value: 'send' };

const onConfirm = vi.fn();
const onSubmit = vi.fn();

const Action = ({ submit }: ActionProps) => {
  const { buttonProps, dialogProps } = useConfirmedAction({
    kind: 'message',
    onConfirm,
    submit,
  });

  return (
    <form
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(
          Object.fromEntries(
            new FormData(event.currentTarget, event.nativeEvent.submitter),
          ),
        );
      }}
    >
      <button {...buttonProps}>Send</button>
      <ConfirmDialog {...dialogProps} title='Send it?' />
    </form>
  );
};

const ActionOutsideForm = () => {
  const { buttonProps, dialogProps } = useConfirmedAction({
    kind: 'always',
    submit: SUBMIT,
  });

  return (
    <>
      <button {...buttonProps}>Send</button>
      <ConfirmDialog {...dialogProps} title='Send it?' />
    </>
  );
};

const ActionWithoutCallback = () => {
  const { buttonProps, dialogProps } = useConfirmedAction({ kind: 'always' });

  return (
    <>
      <button {...buttonProps}>Send</button>
      <ConfirmDialog {...dialogProps} title='Send it?' />
    </>
  );
};

type RenderActionArgs = ActionProps & {
  readonly setting?: ConfirmationSetting;
};

const renderAction = ({ setting, submit }: RenderActionArgs = {}) =>
  render(
    <ConfirmationProvider setting={setting}>
      <Action submit={submit} />
    </ConfirmationProvider>,
  );

const click = (name: string) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

const isDialogOpen = () => document.querySelector('dialog')?.open === true;

beforeEach(() => {
  mockDialogElement();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('useConfirmedAction', () => {
  it('asks without a provider, and runs once confirmed', () => {
    render(<Action />);

    click('Send');
    expect(isDialogOpen()).toBe(true);
    expect(onConfirm).not.toHaveBeenCalled();

    click('Confirm');
    expect(isDialogOpen()).toBe(false);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('asks when the provider has no setting', () => {
    renderAction();

    click('Send');

    expect(isDialogOpen()).toBe(true);
  });

  it('runs nothing when cancelled', () => {
    renderAction({ setting: {}, submit: SUBMIT });

    click('Send');
    click('Cancel');

    expect(isDialogOpen()).toBe(false);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('runs at once when the setting does not ask', () => {
    renderAction({ setting: { message: false } });

    click('Send');

    expect(isDialogOpen()).toBe(false);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('sends the same name and value whether it asked or not', () => {
    renderAction({ setting: { message: true }, submit: SUBMIT });
    click('Send');
    expect(onSubmit).not.toHaveBeenCalled();
    click('Confirm');
    cleanup();

    renderAction({ setting: { message: false }, submit: SUBMIT });
    expect(
      screen.getByRole('button', { name: 'Send' }).getAttribute('type'),
    ).toBe('submit');
    click('Send');

    expect(onSubmit.mock.calls).toEqual([
      [{ intent: 'send' }],
      [{ intent: 'send' }],
    ]);
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it('is the only submit button of its form when it asks, so Enter asks too', () => {
    renderAction({ submit: SUBMIT });

    const button = screen.getByRole('button', { name: 'Send' });

    expect([...document.querySelectorAll('[type="submit"]')]).toEqual([button]);
    expect(button.getAttribute('name')).toBe('intent');
    expect(button.getAttribute('value')).toBe('send');
  });

  it('runs, and submits nothing, when it was opened without a click event', () => {
    const { result } = renderHook(() =>
      useConfirmedAction({ kind: 'always', onConfirm, submit: SUBMIT }),
    );

    act(() => {
      result.current.buttonProps.onClick();
    });
    expect(result.current.dialogProps.isOpen).toBe(true);

    act(() => {
      result.current.dialogProps.onConfirm();
    });
    expect(result.current.dialogProps.isOpen).toBe(false);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('submits nothing when its button has no form', () => {
    render(<ActionOutsideForm />);
    click('Send');
    click('Confirm');

    expect(isDialogOpen()).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('is a plain button with no form to submit', () => {
    renderAction({ setting: { message: false } });

    expect(
      screen.getByRole('button', { name: 'Send' }).getAttribute('type'),
    ).toBe('button');
  });

  it('has no submit button in the server markup while it asks', () => {
    expect(renderToString(<Action submit={SUBMIT} />)).not.toContain(
      'type="submit"',
    );
    expect(
      renderToString(
        <ConfirmationProvider setting={{ message: false }}>
          <Action submit={SUBMIT} />
        </ConfirmationProvider>,
      ),
    ).toContain('type="submit"');
  });

  it('works with no callback', () => {
    render(<ActionWithoutCallback />);
    click('Send');
    click('Confirm');

    expect(isDialogOpen()).toBe(false);
  });
});
