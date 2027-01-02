// @vitest-environment jsdom

import { cleanup, screen } from '@testing-library/react';
import { use } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TableDefaultsContext } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.context';

import { renderWithSavedSettings } from './renderWithSavedSettings.util';

afterEach(cleanup);

const Probe = () => String(use(TableDefaultsContext).canChooseQuickFilters);

describe('renderWithSavedSettings', () => {
  it('gives the content the defaults of the app', () => {
    renderWithSavedSettings({
      content: <Probe />,
      onPersist: vi.fn(),
      tableDefaults: { canChooseQuickFilters: false },
      tableDisplay: {},
    });

    expect(screen.getByText('false')).not.toBeNull();
  });
});
