// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { useIsTableEmpty } from './useIsTableEmpty.hook';

const EMPTY = { hasNoRows: true, isLoading: false };
const EMPTY_LOADING = { hasNoRows: true, isLoading: true };
const FILLED = { hasNoRows: false, isLoading: false };

describe('useIsTableEmpty', () => {
  it('claims nothing about rows that load for the first time', () => {
    const { rerender, result } = renderHook(useIsTableEmpty, {
      initialProps: EMPTY_LOADING,
    });

    expect(result.current).toBe(false);

    rerender(EMPTY);

    expect(result.current).toBe(true);
  });

  it('stays empty while the next answer loads, until rows arrive', () => {
    const { rerender, result } = renderHook(useIsTableEmpty, {
      initialProps: EMPTY,
    });

    rerender(EMPTY_LOADING);

    expect(result.current).toBe(true);

    rerender(FILLED);

    expect(result.current).toBe(false);

    rerender(EMPTY_LOADING);

    expect(result.current).toBe(false);
  });
});
