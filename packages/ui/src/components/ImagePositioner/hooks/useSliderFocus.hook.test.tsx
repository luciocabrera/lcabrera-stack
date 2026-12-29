// @vitest-environment jsdom

import { cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';

import { useSliderFocus } from './useSliderFocus.hook';

afterEach(cleanup);

const Slider = () => {
  const { focusSlider, sliderRef } = useSliderFocus();

  return (
    <>
      <input aria-label='Slider' ref={sliderRef} type='range' />
      <button onClick={focusSlider} type='button'>
        Focus
      </button>
    </>
  );
};

it('focuses the slider and leaves the page where it is scrolled', () => {
  render(<Slider />);

  const focus = vi.spyOn(screen.getByRole('slider'), 'focus');

  screen.getByRole('button').click();

  expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
});

it('does nothing without a slider', () => {
  const { result } = renderHook(() => useSliderFocus());

  expect(() => {
    result.current.focusSlider();
  }).not.toThrow();
});
