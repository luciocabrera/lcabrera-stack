import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { Translations } from '#ui/contexts/TranslationsContext';

export type HelpGuideHeadingLevel = 1 | 2 | 3 | 4 | 5;

export type HelpGuideLabels = Pick<
  Translations['help'],
  'backToIndex' | 'index' | 'notes'
>;
export type HelpGuideNotesHeading = 'always' | 'never' | 'withSteps';

export type HelpGuideProps<TId extends string = string> = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'className' | 'style'
> & {
  readonly customStylex?: StyleXStyles;
  /** Renders the linked list of topics above them, and a link back to it after each topic. Defaults to `true`. */
  readonly hasIndex?: boolean;
  /** The level of the index heading and of each topic title; the headings inside a topic sit one level below. Defaults to `2`. */
  readonly headingLevel?: HelpGuideHeadingLevel;
  /** The index's anchor. Defaults to `help-index`. */
  readonly indexId?: string;
  /** Reaches the index's list of topic links, after its default styles. */
  readonly indexListStylex?: StyleXStyles;
  /** Reaches the box that holds the index, after its default styles. */
  readonly indexStylex?: StyleXStyles;
  /** Replaces the `help` translations for this guide only. */
  readonly labels?: Partial<HelpGuideLabels>;
  /** When a topic's notes get their heading. Defaults to `always`. */
  readonly notesHeading?: HelpGuideNotesHeading;
  /** Reaches each topic's list of notes, after its default styles. */
  readonly notesStylex?: StyleXStyles;
  /** Reaches each note's list item, which has no default styles. */
  readonly noteStylex?: StyleXStyles;
  readonly renderers?: HelpGuideRenderers<TId>;
  /** Reaches each topic's section, after its default styles. */
  readonly sectionStylex?: StyleXStyles;
  /** Reaches each topic's list of steps, after its default styles, so `listStyle: 'none'` there removes the default numbers. */
  readonly stepsStylex?: StyleXStyles;
  /** Reaches each step's list item, which has no default styles. */
  readonly stepStylex?: StyleXStyles;
  /** Reaches each topic title's heading element, after its default styles, so a font size set here sizes the title. */
  readonly titleHeadingStylex?: StyleXStyles;
  /** Reaches each topic title's container, after its default styles; of what it sets, only inherited properties such as the font family reach the heading. */
  readonly titleStylex?: StyleXStyles;
  readonly topics: readonly HelpTopic<TId>[];
};

export type HelpGuideRenderers<TId extends string = string> = {
  /** Fills an index entry's list item in place of the link to the topic, so it must hold its own link to `href`. */
  readonly indexItem?: (args: HelpGuideRenderIndexItemArgs<TId>) => ReactNode;
  /** Replaces the paragraph that holds the intro. */
  readonly intro?: (args: HelpGuideRenderIntroArgs<TId>) => ReactNode;
  /** Replaces the link to where the task is done. */
  readonly link?: (args: HelpGuideRenderLinkArgs<TId>) => ReactNode;
  /** Rendered between a topic's title and its intro, with no wrapper; nothing is drawn there by default. */
  readonly media?: (args: HelpGuideRenderMediaArgs<TId>) => ReactNode;
  /** Fills a note's list item. */
  readonly note?: (args: HelpGuideRenderNoteArgs<TId>) => ReactNode;
  /** Replaces a question's heading and answer. */
  readonly question?: (args: HelpGuideRenderQuestionArgs<TId>) => ReactNode;
  /** Fills a step's list item. */
  readonly step?: (args: HelpGuideRenderStepArgs<TId>) => ReactNode;
};

export type HelpGuideRenderIndexItemArgs<TId extends string = string> = {
  /** The topic's in-page anchor, `#` followed by its id. */
  readonly href: `#${TId}`;
  readonly topic: HelpTopic<TId>;
};

export type HelpGuideRenderIntroArgs<TId extends string = string> = {
  readonly intro: string;
  readonly topic: HelpTopic<TId>;
};

export type HelpGuideRenderLinkArgs<TId extends string = string> = {
  readonly link: HelpTopicLink;
  readonly topic: HelpTopic<TId>;
};

export type HelpGuideRenderMediaArgs<TId extends string = string> = {
  readonly topic: HelpTopic<TId>;
};

export type HelpGuideRenderNoteArgs<TId extends string = string> = {
  readonly index: number;
  readonly note: string;
  readonly topic: HelpTopic<TId>;
};

export type HelpGuideRenderQuestionArgs<TId extends string = string> = {
  readonly headingLevel: HelpGuideSubheadingLevel;
  readonly question: HelpTopicQuestion;
  readonly topic: HelpTopic<TId>;
};

export type HelpGuideRenderStepArgs<TId extends string = string> = {
  readonly index: number;
  readonly step: string;
  readonly topic: HelpTopic<TId>;
};

export type HelpGuideSubheadingLevel = 2 | 3 | 4 | 5 | 6;

export type HelpTopic<TId extends string = string> = {
  /** The topic's anchor, which a help link appends to the guide's path. */
  readonly id: TId;
  readonly intro?: string;
  /** Where in the application the task is done. */
  readonly link?: HelpTopicLink;
  readonly notes?: readonly string[];
  readonly questions?: readonly HelpTopicQuestion[];
  /** Rendered as an ordered list. */
  readonly steps?: readonly string[];
  readonly title: string;
};

export type HelpTopicLink = {
  readonly label: string;
  readonly to: string;
};

export type HelpTopicQuestion = {
  readonly answer: string;
  readonly question: string;
};
