// @vitest-environment jsdom

import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { useFocusOnLabelClick } from './useFocusOnLabelClick.hook';

afterEach(() => {
  document.body.replaceChildren();
});

const setup = () => {
  const label = document.createElement('label');
  const trigger = document.createElement('button');
  label.id = 'label';
  document.body.append(label, trigger);

  return { label, triggerRef: { current: trigger } };
};

describe('useFocusOnLabelClick', () => {
  it('focuses the trigger until it is unmounted', () => {
    const { label, triggerRef } = setup();
    const { unmount } = renderHook(() => {
      useFocusOnLabelClick({ labelId: 'label', triggerRef });
    });

    fireEvent.click(label);
    expect(document.activeElement).toBe(triggerRef.current);

    triggerRef.current.blur();
    unmount();

    fireEvent.click(label);
    expect(document.activeElement).toBe(document.body);
  });

  it.each([undefined, 'missing'])('tolerates the label id %s', (labelId) => {
    const { triggerRef } = setup();

    expect(() => {
      renderHook(() => {
        useFocusOnLabelClick({ labelId, triggerRef });
      }).unmount();
    }).not.toThrow();
  });
});
