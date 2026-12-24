// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { useGroupDescription } from './useGroupDescription.hook';

describe('useGroupDescription', () => {
  it('returns no ids and no group props without a description', () => {
    const { result } = renderHook(() =>
      useGroupDescription({ label: 'Photos' }),
    );

    expect(result.current).toStrictEqual({
      descriptionId: undefined,
      groupProps: {},
      labelId: undefined,
    });
  });

  it('describes and names the group by its label', () => {
    const { result } = renderHook(() =>
      useGroupDescription({ description: 'Shown first.', label: 'Photos' }),
    );
    const { descriptionId, groupProps, labelId } = result.current;

    expect(descriptionId).toBeTypeOf('string');
    expect(labelId).toBeTypeOf('string');
    expect(labelId).not.toBe(descriptionId);
    expect(groupProps).toStrictEqual({
      'aria-describedby': descriptionId,
      'aria-labelledby': labelId,
      role: 'group',
    });
  });

  it('leaves an unlabelled group without aria-labelledby', () => {
    const { result } = renderHook(() =>
      useGroupDescription({ description: 'Shown first.' }),
    );

    expect(result.current.labelId).toBeUndefined();
    expect(result.current.groupProps).toStrictEqual({
      'aria-describedby': result.current.descriptionId,
      'aria-labelledby': undefined,
      role: 'group',
    });
  });
});
