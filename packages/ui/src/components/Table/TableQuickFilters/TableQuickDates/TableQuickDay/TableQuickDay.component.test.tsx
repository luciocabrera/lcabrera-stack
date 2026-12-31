// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TableQuickDay } from './TableQuickDay.component';

const onSettle = vi.fn();

type ShownDay = {
  readonly day: string;
  readonly isHeld: boolean;
};

const toDay = ({ day, isHeld }: ShownDay) => (
  <TableQuickDay
    appliedDay='2026-05-01'
    day={day}
    descriptionId={undefined}
    isDisabled={false}
    isHeld={isHeld}
    isInvalid={false}
    label='Counted from'
    onSettle={onSettle}
    onTake={vi.fn()}
  />
);

const renderDay = () => {
  const { rerender } = render(toDay({ day: '2026-05-01', isHeld: false }));

  return {
    box: screen.getByLabelText<HTMLInputElement>('Counted from'),
    show: (shown: ShownDay) => {
      rerender(toDay(shown));
    },
  };
};

describe('TableQuickDay', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('leaves the box alone while a part of the day is missing', () => {
    const { box, show } = renderDay();

    show({ day: '', isHeld: true });
    expect(box.value).toBe('2026-05-01');

    show({ day: '', isHeld: false });
    expect(box.value).toBe('');
  });

  it('settles on Enter only when the day is whole', () => {
    const { box, show } = renderDay();

    show({ day: '', isHeld: true });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onSettle).not.toHaveBeenCalled();

    show({ day: '2026-05-02', isHeld: false });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onSettle).toHaveBeenCalledOnce();
  });
});
