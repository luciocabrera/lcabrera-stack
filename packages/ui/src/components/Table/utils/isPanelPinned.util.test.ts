import { describe, expect, it } from 'vite-plus/test';

import { isPanelPinned } from './isPanelPinned.util';

describe('isPanelPinned', () => {
  it('follows the saved pin while there is room, or nothing is measured yet', () => {
    expect(isPanelPinned({ isPinSaved: true, room: 416 })).toBe(true);
    expect(isPanelPinned({ isPinSaved: true, room: undefined })).toBe(true);
    expect(isPanelPinned({ isPinSaved: false, room: 416 })).toBe(false);
    expect(isPanelPinned({ isPinSaved: undefined, room: 416 })).toBe(false);
  });

  it('leaves a saved pin aside without room', () => {
    expect(isPanelPinned({ isPinSaved: true, room: 0 })).toBe(false);
  });
});
