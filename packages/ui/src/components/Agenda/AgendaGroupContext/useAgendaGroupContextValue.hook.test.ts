// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { useAgendaGroupContextValue } from './useAgendaGroupContextValue.hook';

describe('useAgendaGroupContextValue', () => {
  it('throws outside an agenda grid', () => {
    expect(() => renderHook(() => useAgendaGroupContextValue())).toThrow(
      'useAgendaGroupContextValue must be used within AgendaGrid',
    );
  });
});
