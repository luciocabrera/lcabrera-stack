import { describe, expect, it } from 'vite-plus/test';

import { tablePinVars } from '../TableBase/tablePins.stylex';
import { toPinnedRightInset } from './toPinnedRightInset.util';

describe('toPinnedRightInset', () => {
  it('keeps the outermost column at the edge', () => {
    expect(toPinnedRightInset(0)).toBe('0px');
  });

  it('moves the others by what the actions column grew', () => {
    expect(toPinnedRightInset(32)).toBe(
      `calc(32px + ${tablePinVars.actionsExtraWidth})`,
    );
  });
});
