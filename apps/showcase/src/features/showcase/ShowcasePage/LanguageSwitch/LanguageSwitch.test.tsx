// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { getTranslations } from '@/i18n/translations';

import { LanguageSwitch } from './LanguageSwitch.component';

const { languageState, setLanguage } = vi.hoisted(() => ({
  languageState: { current: 'en' },
  setLanguage: vi.fn(),
}));

vi.mock('@lcabrera/ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@lcabrera/ui')>()),
  useLanguage: () => ({ language: languageState.current, setLanguage }),
}));

beforeEach(() => {
  setLanguage.mockReset();
});

afterEach(cleanup);

describe('LanguageSwitch', () => {
  it('loads the Spanish texts before it switches to them', async () => {
    languageState.current = 'en';
    setLanguage.mockImplementation((language: string) => {
      expect(getTranslations(language)).toBeDefined();
    });
    render(<LanguageSwitch />);

    fireEvent.click(screen.getByRole('button', { name: 'Español' }));

    await vi.waitFor(() => {
      expect(setLanguage).toHaveBeenCalledWith('es');
    });
    expect(setLanguage.mock.results[0]?.type).toBe('return');
  });

  it('offers English while the page is in Spanish', async () => {
    languageState.current = 'es';
    render(<LanguageSwitch />);

    fireEvent.click(screen.getByRole('button', { name: 'English' }));

    await vi.waitFor(() => {
      expect(setLanguage).toHaveBeenCalledWith('en');
    });
  });
});
