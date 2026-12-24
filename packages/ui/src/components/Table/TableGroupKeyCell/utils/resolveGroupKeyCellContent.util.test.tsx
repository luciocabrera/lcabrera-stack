import type { ReactNode } from 'react';

import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { resolveGroupKeyCellContent } from './resolveGroupKeyCellContent.util';

type ResolveArgs = {
  readonly content?: ReactNode;
  readonly isBucketed?: boolean;
  readonly isSubtotalLevel?: boolean;
  readonly optionLabel?: string;
  readonly subtotal?: (group: string) => string;
  readonly text?: string;
  readonly toText?: string;
};

const UNWORDED = { after: '', before: '' };

const resolve = ({
  content = <span>No show</span>,
  isBucketed = false,
  isSubtotalLevel = false,
  optionLabel,
  subtotal = DEFAULT_TRANSLATIONS.grouping.subtotal,
  text = 'no_show',
  toText,
}: ResolveArgs) =>
  resolveGroupKeyCellContent({
    drawing: { content, optionLabel, text: toText },
    isBucketed,
    isSubtotalLevel,
    subtotal,
    text,
  });

describe('resolveGroupKeyCellContent', () => {
  it('draws the key unworded and reads the text in the drawing', () => {
    expect(resolve({})).toStrictEqual({ text: 'No show', wording: UNWORDED });
  });

  it('prefers the renderer’s own text to the text in the drawing', () => {
    expect(resolve({ optionLabel: 'Label', toText: 'Absent' }).text).toBe(
      'Absent',
    );
  });

  it('reads the drawing when the renderer’s own text is blank', () => {
    expect(resolve({ toText: '  ' }).text).toBe('No show');
  });

  it('trims the text read from the drawing', () => {
    expect(resolve({ content: '  No show ' }).text).toBe('No show');
  });

  it('reads the static option label when the drawing holds no text', () => {
    expect(resolve({ content: <i />, optionLabel: ' No show ' })).toStrictEqual(
      { text: 'No show', wording: UNWORDED },
    );
  });

  it('keeps the group label when nothing else holds text', () => {
    expect(
      resolve({ content: <svg aria-label='No show' role='img' /> }),
    ).toStrictEqual({ text: 'no_show', wording: UNWORDED });
  });

  it('draws nothing for a key bucketed by a period', () => {
    expect(
      resolve({
        isBucketed: true,
        isSubtotalLevel: true,
        text: '2026-03 total',
        toText: 'March',
      }),
    ).toStrictEqual({ text: '2026-03 total', wording: undefined });
  });

  it('words the subtotal around the drawn key', () => {
    expect(
      resolve({ isSubtotalLevel: true, text: 'no_show total' }),
    ).toStrictEqual({
      text: 'No show total',
      wording: { after: ' total', before: '' },
    });
  });

  it('keeps the subtotal label when nothing holds text', () => {
    expect(
      resolve({ content: <i />, isSubtotalLevel: true, text: 'no_show total' }),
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
