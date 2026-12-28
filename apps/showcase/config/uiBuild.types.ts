import type { UI_BUILD_FORMS } from './uiBuild.constants.ts';

export type CompilerReport = {
  readonly app: ModuleCount;
  readonly chunks: readonly ReportedChunk[];
  readonly ui: ModuleCount;
};

export type ModuleCount = {
  readonly compiled: number;
  readonly total: number;
};

export type ModuleOwner = 'app' | 'other' | 'ui';

export type ReportedChunk = {
  readonly cacheMarks: number;
  readonly fileName: string;
};

export type UiBuildForm = (typeof UI_BUILD_FORMS)[number];
