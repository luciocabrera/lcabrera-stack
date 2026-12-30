// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { TableChoiceCheckbox } from './TableChoiceCheckbox.component';

const referenceStyles = stylex.create({
  center: { alignItems: 'center' },
  hidden: { visibility: 'hidden' },
  top: { alignItems: 'flex-start' },
});

const renderLine = (reason?: string) => {
  render(
    <TableChoiceCheckbox
      isChecked
      isDisabled={false}
      label='Sort signs'
      onChange={vi.fn()}
      reason={reason}
    />,
  );
  const box = screen.getByRole('checkbox', { name: 'Sort signs' });
  const line = box.closest('label');

  if (!line) throw new Error('The box has no label around it.');

  return {
    box,
    isAtTop: hasStylexStyle({ element: line, style: referenceStyles.top }),
    isCentred: hasStylexStyle({
      element: line,
      style: referenceStyles.center,
    }),
    line,
  };
};

afterEach(cleanup);

describe('TableChoiceCheckbox', () => {
  it('is one centred line without a reason', () => {
    const { box, isAtTop, isCentred, line } = renderLine();

    expect(line.querySelector('br')).toBeNull();
    expect(box.hasAttribute('aria-describedby')).toBe(false);
    expect({ isAtTop, isCentred }).toEqual({ isAtTop: false, isCentred: true });
  });

  it('says the reason under the label, with the box beside the first line', () => {
    const { box, isAtTop, isCentred } = renderLine('Cards have no headers.');
    const described = box.getAttribute('aria-describedby');

    expect(screen.getByText('Cards have no headers.').id).toBe(described);
    expect({ isAtTop, isCentred }).toEqual({ isAtTop: true, isCentred: false });
  });

  it('keeps the room of a hidden reason without saying it', () => {
    render(
      <TableChoiceCheckbox
        isChecked
        isDisabled={false}
        isReasonHidden
        label='Sort signs'
        onChange={vi.fn()}
        reason='Cards have no headers.'
      />,
    );

    expect(
      hasStylexStyle({
        element: screen.getByText('Cards have no headers.'),
        style: referenceStyles.hidden,
      }),
    ).toBe(true);
    expect(screen.getByRole('checkbox').hasAttribute('aria-describedby')).toBe(
      false,
    );
  });
});
