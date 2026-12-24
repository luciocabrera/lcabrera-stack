import type { ReactNode } from 'react';

import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { resolveGroupKeyCellContent } from './resolveGroupKeyCellContent.util';

type ResolveArgs = {
  readonly isBucketed?: boolean;
  readonly isSubtotalLevel?: boolean;
  readonly renderedKey?: ReactNode;
  readonly subtotal?: (group: string) => string;
  readonly text?: string;
};

const resolve = ({
  isBucketed = false,
  isSubtotalLevel = false,
  renderedKey = <span>No show</span>,
  subtotal = DEFAULT_TRANSLATIONS.grouping.subtotal,
  text = 'no_show',
}: ResolveArgs) =>
  resolveGroupKeyCellContent({
    isBucketed,
    isSubtotalLevel,
    renderedKey,
    subtotal,
    text,
  });

describe('resolveGroupKeyCellContent', () => {
  it('draws the rendered key unworded and reads its text', () => {
    expect(resolve({})).toStrictEqual({
      text: 'No show',
      wording: { after: '', before: '' },
    });
  });

  it('trims the text read from the rendered key', () => {
    expect(resolve({ renderedKey: '  No show ' }).text).toBe('No show');
  });

  it('keeps the label as text when the rendered key holds none', () => {
    expect(
      resolve({ renderedKey: <svg aria-label='No show' role='img' /> }),
    ).toStrictEqual({
      text: 'no_show',
      wording: { after: '', before: '' },
    });
  });

  it('draws nothing for a key bucketed by a period', () => {
    expect(
      resolve({
        isBucketed: true,
        isSubtotalLevel: true,
        text: '2026-03 total',
      }),
    ).toStrictEqual({ text: '2026-03 total', wording: undefined });
  });

  it('words the subtotal around the rendered key', () => {
    expect(
      resolve({ isSubtotalLevel: true, text: 'no_show total' }),
    ).toStrictEqual({
      text: 'No show total',
      wording: { after: ' total', before: '' },
    });
  });

  it('keeps the subtotal label when the rendered key holds no text', () => {
    expect(
      resolve({
        isSubtotalLevel: true,
        renderedKey: <i />,
        text: 'no_show total',
      }),
    ).toStrictEqual({
      text: 'no_show total',
      wording: { after: ' total', before: '' },
    });
  });

  it('draws nothing when the subtotal wording names no group', () => {
    expect(
      resolve({
        isSubtotalLevel: true,
        subtotal: () => 'Subtotal',
        text: 'Subtotal',
      }),
    ).toStrictEqual({ text: 'Subtotal', wording: undefined });
  });
});
