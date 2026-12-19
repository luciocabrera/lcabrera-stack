// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

import { CopyButton } from './CopyButton.component';

afterEach(cleanup);

describe('CopyButton', () => {
  const writeTextMock = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(navigator, {
      clipboard: { writeText: writeTextMock },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('copies the value to the clipboard when clicked', async () => {
    render(<CopyButton label='Copy JSON' value='{"a":1}' />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy JSON' }));

    expect(writeTextMock).toHaveBeenCalledWith('{"a":1}');
  });

  it('shows a confirmation label after copying, then reverts', async () => {
    render(<CopyButton label='Copy JSON' value='{"a":1}' />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy JSON' }));
    });

    expect(screen.getByRole('button', { name: 'Copied' })).toBeDefined();

    await act(async () => {
      vi.advanceTimersByTime(1500);
    });

    expect(screen.getByRole('button', { name: 'Copy JSON' })).toBeDefined();
  });

  it('takes its name and its confirmation from the translations', async () => {
    render(
      <TranslationsProvider
        translations={{ copy: { copied: 'Copiado', copy: 'Copiar' } }}
      >
        <CopyButton value='1' />
      </TranslationsProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copiar' }));
    });

    expect(screen.getByRole('button', { name: 'Copiado' })).toBeDefined();
  });

  it('names the action in the tooltip before copying', async () => {
    HTMLElement.prototype.showPopover = vi.fn();
    HTMLElement.prototype.hidePopover = vi.fn();
    render(<CopyButton value='1' />);

    const button = screen.getByRole('button', { name: 'Copy' });
    fireEvent.mouseEnter(button.parentElement ?? button);
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText('Copy')).toBeDefined();
    expect(screen.queryByText('Copied!')).toBeNull();
  });

  it('confirms in the tooltip and is named Copy by default', async () => {
    render(<CopyButton value='1' />);

    HTMLElement.prototype.showPopover = vi.fn();
    HTMLElement.prototype.hidePopover = vi.fn();
    const button = screen.getByRole('button', { name: 'Copy' });
    await act(async () => {
      fireEvent.click(button);
    });
    fireEvent.mouseEnter(button.parentElement ?? button);

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText('Copied!')).toBeDefined();
  });
});
