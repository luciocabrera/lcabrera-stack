import type { HelpGuideRenderNoteArgs } from '../HelpGuide.types';

export const renderNote = <TId extends string>({
  note,
}: HelpGuideRenderNoteArgs<TId>) => note;
