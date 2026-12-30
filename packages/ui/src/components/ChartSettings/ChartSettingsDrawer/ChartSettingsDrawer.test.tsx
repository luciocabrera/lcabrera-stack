// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { TrendSparkline } from '#ui/components/TrendSparkline/TrendSparkline.component';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import { openChartSettingsByName } from '../ChartSettings.fixtures';

const dialogMocksRef = { current: { restore: () => {} } };

beforeEach(() => {
  dialogMocksRef.current = mockDialogElement(false);
});

afterEach(() => {
  cleanup();
  dialogMocksRef.current.restore();
});

describe('ChartSettingsDrawer', () => {
  it('names the panel with the title in its header', () => {
    render(
      <TrendSparkline label='Visits' points={[{ value: 1 }, { value: 2 }]} />,
    );

    openChartSettingsByName('Settings for Visits');

    const panel = screen.getByRole('dialog', { hidden: true });

    expect(panel.getAttribute('aria-label')).toBe('Settings for Visits');
    expect(
      screen.getByRole('heading', {
        hidden: true,
        name: 'Settings for Visits',
      }),
    ).toBeDefined();
  });
});
