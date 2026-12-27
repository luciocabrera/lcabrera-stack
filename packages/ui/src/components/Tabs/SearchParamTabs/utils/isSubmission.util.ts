export const isSubmission = (formMethod: string | undefined) =>
  formMethod !== undefined && formMethod !== 'GET';
