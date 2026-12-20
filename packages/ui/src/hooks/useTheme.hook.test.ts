// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';

import type { ThemeContextValue } from '#ui/types/theme.types';

vi.unmock('#ui/hooks/useTheme.hook');

vi.mock('#ui/contexts/ThemeContext', async () => {
  const { createContext } = await import('react');

  return {
    ThemeContext: createContext<ThemeContextValue | undefined>(undefined),
  };
});

import { ThemeContext } from '#ui/contexts/ThemeContext';

import { useTheme } from './useTheme.hook';

type WrapperProps = {
  readonly children: ReactNode;
};

const contextValue: ThemeContextValue = {
  isDarkMode: true,
  preference: 'dark',
  setPreference: vi.fn(),
  setTheme: vi.fn(),
  theme: 'dark',
  toggleTheme: vi.fn(),
};

const ThemeContextWrapper = ({ children }: WrapperProps) =>
  createElement(ThemeContext, { value: contextValue }, children);

describe('useTheme', () => {
  it('returns the current ThemeContext value', () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ThemeContextWrapper,
    });

    expect(result.current).toBe(contextValue);
  });

  it('throws when used outside ThemeProvider', () => {
    expect(() => renderHook(() => useTheme())).toThrow(
      'useTheme must be used within a ThemeProvider',
    );
  });
});
