import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { agendaStyles } from './Agenda.stylex';

type ReadArgs = {
  readonly condition?: string;
  readonly property: string;
};

const EDGE = '--agenda-details-edge';

const IN_FIREFOX = '@supports (-moz-appearance: none)';

const SOURCES = import.meta.glob<string>('./Agenda.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/Agenda/Agenda.stylex.ts',
    source: SOURCES['./Agenda.stylex.ts'] ?? '',
  },
]);

const read = ({ condition, property }: ReadArgs) =>
  readStylexDeclaration({
    className: stylex.props(agendaStyles.details).className,
    condition,
    property,
    rules,
  });

describe('the edge the agenda details stop at', () => {
  it('is the edge of the viewport, except in Firefox', () => {
    expect(read({ property: EDGE })).toBe('0px');
    expect(read({ condition: IN_FIREFOX, property: EDGE })).toBe('-1000000px');
  });

  it('limits the insets that read the block', () => {
    expect(read({ property: 'top' })).toBe(`max(var(${EDGE}),anchor(start))`);
    expect(read({ property: 'inset-inline-start' })).toBe(
      `max(var(${EDGE}),anchor(end))`,
    );
  });
});
