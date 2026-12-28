import { describe, expect, it } from 'vite-plus/test';

import { readUiBuildForm } from './readUiBuildForm.util.ts';

describe('readUiBuildForm', () => {
  it.each(['compiled', 'uncompiled', undefined])('accepts %s', (value) => {
    expect(readUiBuildForm(value)).toBe(value);
  });

  it.each(['', 'off', 'Uncompiled'])('refuses "%s"', (value) => {
    expect(() => readUiBuildForm(value)).toThrow(
      `SHOWCASE_UI_BUILD must be "compiled" or "uncompiled", not "${value}".`,
    );
  });
});
