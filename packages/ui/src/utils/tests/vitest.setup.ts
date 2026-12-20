import { vi } from 'vite-plus/test';

vi.mock('#ui/hooks/useTheme.hook', () => ({
  useTheme: () => ({
    isDarkMode: false,
    preference: 'light',
    setPreference: vi.fn(),
    setTheme: vi.fn(),
    theme: 'light',
    toggleTheme: vi.fn(),
  }),
}));
