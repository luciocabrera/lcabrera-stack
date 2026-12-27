import { describe, expect, it } from 'vite-plus/test';

import { inlineStylexConstants } from './inlineStylexConstants.util';

const CONSTANTS = [
  '_inject({ ltr: "", priority: 0, constKey: "x1", constVal: "@media print" });',
  '_inject({ ltr: "", priority: 0, constKey: "x2", constVal: "16px" });',
].join('\n');

describe('inlineStylexConstants', () => {
  it('replaces every reference to a constant and leaves other variables', () => {
    expect(
      inlineStylexConstants(
        `${CONSTANTS}\n_inject({ ltr: "var(--x1){.a.a{width:max(var(--x2),var(--x3),var(--x2))}}" });`,
      ),
    ).toBe(
      `${CONSTANTS}\n_inject({ ltr: "@media print{.a.a{width:max(16px,var(--x3),16px)}}" });`,
    );
  });

  it('changes nothing in code with no constants', () => {
    const code = '_inject({ ltr: ".a{color:var(--x1)}" });';

    expect(inlineStylexConstants(code)).toBe(code);
  });
});
