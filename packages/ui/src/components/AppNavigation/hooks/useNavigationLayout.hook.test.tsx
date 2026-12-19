// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const { collapsedPreferenceMock, sizePreferenceMock } = vi.hoisted(() => ({
  collapsedPreferenceMock: vi.fn<() => string | undefined>(),
  sizePreferenceMock: vi.fn<() => string | undefined>(),
}));

vi.mock('#ui/contexts/GlobalSettingsContext/selectors', () => ({
  useGetGlobalNavigationCollapsedPreference: () => collapsedPreferenceMock(),
  useGetGlobalNavigationSizePreference: () => sizePreferenceMock(),
}));

import { NAV_DENSITY } from '../AppNavigation.constants';
import { NavigationPhoneMenuContext } from '../NavigationPhoneMenu/NavigationPhoneMenu.context';
import { useNavigationLayout } from './useNavigationLayout.hook';

const PhoneMenu = ({ children }: { readonly children: ReactNode }) => (
  <NavigationPhoneMenuContext value>{children}</NavigationPhoneMenuContext>
);

beforeEach(() => {
  collapsedPreferenceMock.mockReturnValue(undefined);
  sizePreferenceMock.mockReturnValue(undefined);
});

afterEach(cleanup);

describe('useNavigationLayout', () => {
  it('is expanded and medium when the reader has chosen nothing', () => {
    const { result } = renderHook(useNavigationLayout);

    expect(result.current).toEqual({
      density: NAV_DENSITY.medium,
      isExpanded: true,
      size: 'medium',
    });
  });

  it('follows what the reader chose for the sidebar', () => {
    collapsedPreferenceMock.mockReturnValue('collapsed');
    sizePreferenceMock.mockReturnValue('compact');

    const { result } = renderHook(useNavigationLayout);

    expect(result.current).toEqual({
      density: NAV_DENSITY.compact,
      isExpanded: false,
      size: 'compact',
    });
  });

  it('ignores the sidebar choices in the phone menu', () => {
    collapsedPreferenceMock.mockReturnValue('collapsed');
    sizePreferenceMock.mockReturnValue('compact');

    const { result } = renderHook(useNavigationLayout, { wrapper: PhoneMenu });

    expect(result.current).toEqual({
      density: NAV_DENSITY.large,
      isExpanded: true,
      size: 'large',
    });
  });
});
