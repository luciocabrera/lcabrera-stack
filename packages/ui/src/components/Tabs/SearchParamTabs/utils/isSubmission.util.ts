import type { Navigation } from 'react-router';

export const isSubmission = (formMethod: Navigation['formMethod']) =>
  formMethod !== undefined && formMethod !== 'GET';
