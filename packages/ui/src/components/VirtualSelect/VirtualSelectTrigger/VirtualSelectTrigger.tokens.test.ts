import { describe, expect, it } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { getTriggerStyleProps } from './utils';

const SOURCES = import.meta.glob<string>('./VirtualSelectTrigger.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/VirtualSelect/VirtualSelectTrigger/VirtualSelectTrigger.stylex.ts',
    source: SOURCES['./VirtualSelectTrigger.stylex.ts'] ?? '',
  },
]);

type TriggerStyleArgs = Parameters<typeof getTriggerStyleProps>[0];

const readBorder = (args: TriggerStyleArgs) => {
  const { className } = getTriggerStyleProps(args);

  return {
    bottomColor: readStylexDeclaration({
      className,
      property: 'border-bottom-color',
      rules,
    }),
    bottomWidth: readStylexDeclaration({
      className,
      property: 'border-bottom-width',
      rules,
    }),
    width: readStylexDeclaration({
      className,
      property: 'border-width',
      rules,
    }),
  };
};

describe('the bottom border of the VirtualSelect trigger', () => {
  it('keeps its width, unseen, while the list is open below', () => {
    expect(readBorder({ isAttachedBelow: true, isOpen: true })).toEqual({
      bottomColor: 'transparent',
      bottomWidth: undefined,
      width: '1px',
    });
  });

  it('is gone on the edge a select shares with a control below it', () => {
    expect(readBorder({ attachedEdge: 'bottom', isOpen: false })).toEqual({
      bottomColor: undefined,
      bottomWidth: '0',
      width: '1px',
    });
  });
});
