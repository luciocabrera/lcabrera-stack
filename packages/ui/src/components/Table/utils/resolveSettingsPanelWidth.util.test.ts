import { describe, expect, it } from 'vite-plus/test';

import { resolveSettingsPanelWidth } from './resolveSettingsPanelWidth.util';

describe('resolveSettingsPanelWidth', () => {
  it('takes a width the reader settled on', () => {
    expect(resolveSettingsPanelWidth({ room: undefined, width: 480 })).toBe(
      480,
    );
  });

  it('takes no more than the room a pinned panel has', () => {
    expect(resolveSettingsPanelWidth({ room: 680, width: 900 })).toBe(680);
    expect(resolveSettingsPanelWidth({ room: 680, width: 480 })).toBe(480);
  });

  it('refuses what a cookie can hold but a width cannot be', () => {
    expect([
      resolveSettingsPanelWidth({ room: undefined, width: '480' }),
      resolveSettingsPanelWidth({ room: undefined, width: Number.NaN }),
      resolveSettingsPanelWidth({
        room: undefined,
        width: Number.POSITIVE_INFINITY,
      }),
      resolveSettingsPanelWidth({ room: undefined, width: 0 }),
      resolveSettingsPanelWidth({ room: undefined, width: -320 }),
      resolveSettingsPanelWidth({ room: undefined, width: undefined }),
      resolveSettingsPanelWidth({ room: 680, width: undefined }),
    ]).toStrictEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });
});
