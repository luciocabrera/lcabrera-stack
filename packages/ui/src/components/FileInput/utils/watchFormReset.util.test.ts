// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { watchFormReset } from './watchFormReset.util';

const mountForm = () => {
  const form = document.createElement('form');
  const input = document.createElement('input');

  form.append(input);
  document.body.append(form);

  return { form, input };
};

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('watchFormReset', () => {
  it('calls onReset once its form has reset, not while the reset is dispatched', () => {
    vi.useFakeTimers();
    const { form, input } = mountForm();
    const onReset = vi.fn();

    watchFormReset({ input, onReset });
    form.reset();
    const callsDuringReset = onReset.mock.calls.length;

    vi.runAllTimers();

    expect([callsDuringReset, onReset.mock.calls.length]).toStrictEqual([0, 1]);
  });

  it('ignores a reset a listener cancels after it', () => {
    vi.useFakeTimers();
    const { form, input } = mountForm();
    const onReset = vi.fn();

    watchFormReset({ input, onReset });
    form.addEventListener('reset', (event) => {
      event.preventDefault();
    });
    form.reset();
    vi.runAllTimers();

    expect(onReset).not.toHaveBeenCalled();
  });

  it('ignores a reset of a form that does not own the input', () => {
    vi.useFakeTimers();
    const { input } = mountForm();
    const { form: otherForm } = mountForm();
    const onReset = vi.fn();

    watchFormReset({ input, onReset });
    otherForm.reset();
    vi.runAllTimers();

    expect(onReset).not.toHaveBeenCalled();
  });

  it('follows the form the input names by its form attribute', () => {
    vi.useFakeTimers();
    const { input } = mountForm();
    const { form: namedForm } = mountForm();
    const onReset = vi.fn();

    namedForm.id = 'named';
    input.setAttribute('form', 'named');
    watchFormReset({ input, onReset });
    namedForm.reset();
    vi.runAllTimers();

    expect(onReset).toHaveBeenCalledOnce();
  });

  it('stops listening once stopped, and still delivers a reset that came before', () => {
    vi.useFakeTimers();
    const { form, input } = mountForm();
    const onReset = vi.fn();

    const stop = watchFormReset({ input, onReset });

    form.reset();
    stop();
    form.reset();
    vi.runAllTimers();

    expect(onReset).toHaveBeenCalledOnce();
  });

  it('does nothing for an input outside any form', () => {
    vi.useFakeTimers();
    const input = document.createElement('input');
    const { form } = mountForm();
    const onReset = vi.fn();

    document.body.append(input);
    watchFormReset({ input, onReset });
    form.reset();
    vi.runAllTimers();

    expect(onReset).not.toHaveBeenCalled();
  });
});
