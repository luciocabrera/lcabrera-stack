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

import { Button } from '#ui/components/Button';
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

const GuardedForm = () => {
  const { buttonProps, dialogProps, formProps, isReady } = useConfirmedAction({
    kind: 'message',
    onConfirm,
    submit: SUBMIT,
  });

  return (
    <form
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        formProps.onSubmit(event);

        if (event.defaultPrevented) return;

        event.preventDefault();
        onSubmit(
          Object.fromEntries(
            new FormData(event.currentTarget, event.nativeEvent.submitter),
          ),
        );
      }}
    >
      <input aria-label='Note' defaultValue='hi' name='note' />
      <Button {...buttonProps}>Send</Button>
      <button disabled={!isReady} name='intent' type='submit' value='copy'>
        Copy
      </button>
      <ConfirmDialog {...dialogProps} title='Send it?' />
    </form>
  );
};

const renderGuardedForm = (setting?: ConfirmationSetting) => {
  render(
    <ConfirmationProvider setting={setting}>
      <GuardedForm />
    </ConfirmationProvider>,
  );
};

const sendWithoutButton = () => {
  const form = screen.getByRole<HTMLInputElement>('textbox').form;

  act(() => {
    form?.requestSubmit();
  });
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

  it('is a disabled submit button in the server markup while it asks, so Enter sends nothing', () => {
    expect(renderToString(<Action submit={SUBMIT} />)).toMatch(
      /<button(?=[^>]* type="submit")[^>]* disabled=""/u,
    );
    expect(renderToString(<Action />)).not.toContain('disabled');
    expect(
      renderToString(
        <ConfirmationProvider setting={{ message: false }}>
          <Action submit={SUBMIT} />
        </ConfirmationProvider>,
      ),
    ).toMatch(/<button(?![^>]* disabled)[^>]* type="submit"/u);
  });

  it('is enabled once the page has hydrated', () => {
    renderAction({ submit: SUBMIT });

    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Send' }).disabled,
    ).toBe(false);
  });

  it('works with no callback', () => {
    render(<ActionWithoutCallback />);
    click('Send');
    click('Confirm');

    expect(isDialogOpen()).toBe(false);
  });
});

describe('useConfirmedAction on a whole form', () => {
  it.each([
    {
      name: 'its own button',
      send: () => {
        click('Send');
      },
      sent: { intent: 'send', note: 'hi' },
    },
    {
      name: 'another submit button',
      send: () => {
        click('Copy');
      },
      sent: { intent: 'copy', note: 'hi' },
    },
    { name: 'no button', send: sendWithoutButton, sent: { note: 'hi' } },
  ])(
    'asks once when it is sent by $name, then sends it so',
    ({ send, sent }) => {
      renderGuardedForm();

      send();
      expect(isDialogOpen()).toBe(true);
      expect(onConfirm).not.toHaveBeenCalled();
      expect(onSubmit).not.toHaveBeenCalled();

      click('Confirm');
      expect(isDialogOpen()).toBe(false);
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls).toEqual([[sent]]);
    },
  );

  it('asks again for the next submit, and sends nothing when cancelled', () => {
    renderGuardedForm();
    click('Copy');
    click('Confirm');
    onSubmit.mockClear();

    click('Copy');
    expect(isDialogOpen()).toBe(true);
    click('Cancel');

    expect(isDialogOpen()).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    {
      name: 'its own button',
      send: () => {
        click('Send');
      },
    },
    {
      name: 'another submit button',
      send: () => {
        click('Copy');
      },
    },
    { name: 'no button', send: sendWithoutButton },
  ])(
    'runs onConfirm once and sends at once when the setting does not ask: $name',
    ({ send }) => {
      renderGuardedForm({ message: false });

      send();

      expect(isDialogOpen()).toBe(false);
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onSubmit).toHaveBeenCalledTimes(1);
    },
  );

  it('runs onConfirm again when the button it was pressed with is sent by code', () => {
    renderGuardedForm({ message: false });
    click('Send');

    const button = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Send',
    });
    act(() => {
      button.form?.requestSubmit(button);
    });

    expect(onConfirm).toHaveBeenCalledTimes(2);
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it('has no submit button in the server markup that can send it unasked', () => {
    const markup = renderToString(<GuardedForm />);

    expect(markup).toMatch(/<button(?=[^>]* disabled="")[^>]* value="copy"/u);
    expect(markup).toMatch(/<button(?=[^>]* disabled="")[^>]* value="send"/u);
    expect(
      renderToString(
        <ConfirmationProvider setting={{ message: false }}>
          <GuardedForm />
        </ConfirmationProvider>,
      ),
    ).not.toContain('disabled');
  });
});
