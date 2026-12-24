import { describe, expectTypeOf, it } from 'vite-plus/test';

import type {
  HelpGuideProps,
  HelpGuideRenderIndexItemArgs,
  HelpLinkProps,
  HelpTopic,
} from '#ui/components/HelpGuide';

type TopicId = 'export' | 'import';

describe('help guide types', () => {
  it('takes a topic whose id is in the union', () => {
    expectTypeOf<{
      readonly id: 'import';
      readonly title: string;
    }>().toExtend<HelpTopic<TopicId>>();
    expectTypeOf<{
      readonly topics: readonly [
        { readonly id: 'export'; readonly title: string },
      ];
    }>().toExtend<HelpGuideProps<TopicId>>();
  });

  it('refuses a topic whose id is outside the union', () => {
    expectTypeOf<{
      readonly id: 'print';
      readonly title: string;
    }>().not.toExtend<HelpTopic<TopicId>>();
    expectTypeOf<{
      readonly topics: readonly [
        { readonly id: 'print'; readonly title: string },
      ];
    }>().not.toExtend<HelpGuideProps<TopicId>>();
  });

  it('links only to an id in the union', () => {
    expectTypeOf<{
      readonly helpPath: string;
      readonly topic: 'export';
    }>().toExtend<HelpLinkProps<TopicId>>();
    expectTypeOf<{
      readonly helpPath: string;
      readonly topic: 'print';
    }>().not.toExtend<HelpLinkProps<TopicId>>();
  });

  it('hands an index item the anchor of a topic in the union', () => {
    expectTypeOf<HelpGuideRenderIndexItemArgs<TopicId>['href']>().toEqualTypeOf<
      '#export' | '#import'
    >();
  });

  it('needs the path the guide is served at', () => {
    expectTypeOf<{
      readonly topic: 'export';
    }>().not.toExtend<HelpLinkProps<TopicId>>();
  });
});
