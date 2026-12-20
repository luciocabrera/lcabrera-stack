import { describe, expect, it } from 'vite-plus/test';

import { getTriggerLabelProps } from './getTriggerLabelProps.util';

describe('getTriggerLabelProps', () => {
  it('names the trigger by its own label and then by its own content', () => {
    expect(
      getTriggerLabelProps({
        hasOwnLabel: true,
        labelId: 'status',
        triggerId: 'status-trigger',
        valueCount: 1,
      }),
    ).toStrictEqual({
      'aria-describedby': undefined,
      'aria-invalid': undefined,
      'aria-labelledby': 'status status-trigger',
      id: 'status-trigger',
    });
  });

  it('names the trigger by an outside label and describes it by its values', () => {
    expect(
      getTriggerLabelProps({
        describedBy: 'error',
        hasOwnLabel: false,
        isInvalid: true,
        labelId: 'status',
        triggerId: 'trigger',
        valueCount: 2,
      }),
    ).toStrictEqual({
      'aria-describedby': 'trigger-value-0 trigger-value-1 error',
      'aria-invalid': true,
      'aria-labelledby': 'status',
      id: 'trigger',
    });
  });

  it('describes an unlabelled trigger only by what it was given', () => {
    expect(
      getTriggerLabelProps({
        describedBy: 'hint',
        hasOwnLabel: false,
        isInvalid: false,
        triggerId: 'trigger',
        valueCount: 1,
      }),
    ).toStrictEqual({
      'aria-describedby': 'hint',
      'aria-invalid': undefined,
      'aria-labelledby': undefined,
      id: 'trigger',
    });
  });

  it('adds nothing when the select has no label, id or description', () => {
    expect(
      getTriggerLabelProps({ hasOwnLabel: false, valueCount: 1 }),
    ).toStrictEqual({
      'aria-describedby': undefined,
      'aria-invalid': undefined,
      'aria-labelledby': undefined,
      id: undefined,
    });
  });

  it('refers to no value it cannot name without a trigger id', () => {
    expect(
      getTriggerLabelProps({
        hasOwnLabel: false,
        labelId: 'status',
        valueCount: 1,
      })['aria-describedby'],
    ).toBeUndefined();
  });
});
