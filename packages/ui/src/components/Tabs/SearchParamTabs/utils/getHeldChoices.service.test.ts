import { describe, expect, it } from 'vite-plus/test';

import { createSlowRouter } from '../SearchParamTabs.fixtures';
import { getHeldChoices } from './getHeldChoices.service';

describe('getHeldChoices', () => {
  it('gives one instance per router', () => {
    const { router } = createSlowRouter();
    const choices = getHeldChoices(router);

    expect(getHeldChoices(router)).toBe(choices);
    expect(getHeldChoices(createSlowRouter().router)).not.toBe(choices);
  });
});
