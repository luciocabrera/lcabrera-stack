import { createContext } from 'react-router';

export const formPreviewContext = createContext<FormData | undefined>(
  undefined,
);

export const FORM_PREVIEW_ROBOTS = 'noindex';
