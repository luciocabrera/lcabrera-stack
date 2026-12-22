import type { ReactNode } from 'react';

export type HelpTopicListProps = {
  readonly heading?: ReactNode;
  readonly isOrdered: boolean;
  readonly items: readonly string[];
  readonly renderItem: (args: HelpTopicListRenderItemArgs) => ReactNode;
};

type HelpTopicListRenderItemArgs = {
  readonly index: number;
  readonly item: string;
};
