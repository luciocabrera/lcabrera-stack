import { useRef } from 'react';

export const useSliderFocus = () => {
  const sliderRef = useRef<HTMLInputElement>(null);

  const focusSlider = () => {
    sliderRef.current?.focus({ preventScroll: true });
  };

  return { focusSlider, sliderRef };
};
