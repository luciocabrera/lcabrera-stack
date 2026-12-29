// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from '../VirtualSelectTrigger.stylex';
import { renderTriggerContent } from './renderTriggerContent.util';

afterEach(cleanup);

describe('renderTriggerContent', () => {
  it('renders the placeholder when there is no selection', () => {
    render(
      renderTriggerContent({
        hasSelection: false,
        mode: 'single',
        onRemoveTag: vi.fn(),
        overflowCount: 0,
        placeholder: 'Pick one',
        selected: [],
        translations: DEFAULT_TRANSLATIONS.select,
        visibleTags: [],
      }),
    );

    expect(screen.getByText('Pick one').textContent).toBe('Pick one');
  });

  it('renders the single selected label', () => {
    render(
      renderTriggerContent({
        hasSelection: true,
        mode: 'single',
        onRemoveTag: vi.fn(),
        overflowCount: 0,
        placeholder: 'Pick one',
        selected: ['Alpha'],
        translations: DEFAULT_TRANSLATIONS.select,
        visibleTags: ['Visible Alpha'],
      }),
    );

    expect(screen.getByText('Visible Alpha').textContent).toBe('Visible Alpha');
  });

  it('draws no avatar without a label to take initials from', () => {
    const { container } = render(
      renderTriggerContent({
        avatar: {},
        hasSelection: true,
        mode: 'single',
        onRemoveTag: vi.fn(),
        overflowCount: 0,
        placeholder: 'Pick one',
        selected: [],
        translations: DEFAULT_TRANSLATIONS.select,
        visibleTags: [],
      }),
    );

    expect(container.childElementCount).toBe(1);
    expect(container.textContent).toBe('');
  });

  it('renders removable multi tags with overflow text', () => {
    const onRemoveTag = vi.fn();

    render(
      renderTriggerContent({
        hasSelection: true,
        mode: 'multi',
        onRemoveTag,
        overflowCount: 2,
        placeholder: 'Pick one',
        selected: ['Alpha', 'Bravo'],
        translations: DEFAULT_TRANSLATIONS.select,
        visibleTags: ['Alpha'],
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Remove Alpha' }));

    expect(onRemoveTag).toHaveBeenCalledWith('Alpha');
    expect(screen.getByText('+2 more').textContent).toBe('+2 more');
    expect(
      hasStylexStyle({
        element: screen.getByText('Alpha').parentElement ?? document.body,
        style: styles.triggerTag,
      }),
    ).toBe(true);
  });

  it.each([
    { isDisabled: true, mode: 'single', selected: [], text: 'Pick one' },
    { isDisabled: true, mode: 'single', selected: ['Alpha'], text: 'Alpha' },
    { isDisabled: true, mode: 'multi', selected: ['Alpha'], text: '+2 more' },
    { isDisabled: false, mode: 'single', selected: [], text: 'Pick one' },
    { isDisabled: false, mode: 'single', selected: ['Alpha'], text: 'Alpha' },
    { isDisabled: false, mode: 'multi', selected: ['Alpha'], text: '+2 more' },
  ] as const)(
    'mutes "$text" only while disabled: $isDisabled',
    ({ isDisabled, mode, selected, text }) => {
      render(
        renderTriggerContent({
          hasSelection: selected.length > 0,
          isDisabled,
          mode,
          onRemoveTag: vi.fn(),
          overflowCount: 2,
          placeholder: 'Pick one',
          selected,
          translations: DEFAULT_TRANSLATIONS.select,
          visibleTags: selected,
        }),
      );

      expect(
        hasStylexStyle({
          element: screen.getByText(text),
          style: styles.triggerTextDisabled,
        }),
      ).toBe(isDisabled);
    },
  );
});
