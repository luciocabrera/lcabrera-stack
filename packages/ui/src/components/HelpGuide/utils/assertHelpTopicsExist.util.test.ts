import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { HelpTopic } from '#ui/components/HelpGuide';

import { assertHelpTopicsExist } from '#ui/components/HelpGuide';

type TopicId = 'export' | 'import' | 'share';

const TOPICS: readonly HelpTopic<TopicId>[] = [
  { id: 'import', title: 'Import a file' },
  { id: 'export', title: 'Export a file' },
];

describe('assertHelpTopicsExist', () => {
  it('passes when every referenced id has a topic', () => {
    expect(() =>
      assertHelpTopicsExist({ ids: ['export', 'import'], topics: TOPICS }),
    ).not.toThrow();
  });

  it('passes when nothing is referenced', () => {
    expect(() =>
      assertHelpTopicsExist({ ids: [], topics: TOPICS }),
    ).not.toThrow();
  });

  it('names a referenced id that has no topic', () => {
    expect(() =>
      assertHelpTopicsExist({ ids: ['import', 'share'], topics: TOPICS }),
    ).toThrow(new Error('No help topic has the id: share'));
  });

  it('names each missing id once, in the order they are referenced', () => {
    expect(() =>
      assertHelpTopicsExist({
        ids: ['share', 'import', 'share'],
        topics: TOPICS.filter(({ id }) => id === 'export'),
      }),
    ).toThrow(new Error('No help topic has the id: share, import'));
  });

  it('takes only ids of the union', () => {
    type Args = Parameters<typeof assertHelpTopicsExist<TopicId>>[0];

    expectTypeOf<{
      readonly ids: readonly ['share'];
      readonly topics: typeof TOPICS;
    }>().toExtend<Args>();
    expectTypeOf<{
      readonly ids: readonly ['print'];
      readonly topics: typeof TOPICS;
    }>().not.toExtend<Args>();
  });
});
