import { describe, expect, it } from 'vite-plus/test';

import {
  PERSIST_COOKIE_ACTION,
  PERSIST_COOKIE_REVALIDATE_FIELD,
} from '#ui/constants/globalSettings.constants';

import { isWriteSubmission } from './isWriteSubmission.util';

const withRevalidate = () => {
  const formData = new FormData();

  formData.set(PERSIST_COOKIE_REVALIDATE_FIELD, 'true');

  return formData;
};

describe('isWriteSubmission', () => {
  it.each([
    { name: 'a load', submission: {} },
    { name: 'a search form', submission: { formMethod: 'GET' as const } },
    {
      name: 'a saved table setting',
      submission: {
        formAction: PERSIST_COOKIE_ACTION,
        formData: new FormData(),
        formMethod: 'POST' as const,
      },
    },
    {
      name: 'a table setting sent without form data',
      submission: {
        formAction: PERSIST_COOKIE_ACTION,
        formMethod: 'POST' as const,
      },
    },
  ])('is false for $name', ({ submission }) => {
    expect(isWriteSubmission(submission)).toBe(false);
  });

  it.each([
    {
      name: 'a post',
      submission: { formAction: '/orders', formMethod: 'POST' as const },
    },
    {
      name: 'a delete',
      submission: { formAction: '/orders', formMethod: 'DELETE' as const },
    },
    {
      name: 'a setting that a loader reads',
      submission: {
        formAction: PERSIST_COOKIE_ACTION,
        formData: withRevalidate(),
        formMethod: 'POST' as const,
      },
    },
  ])('is true for $name', ({ submission }) => {
    expect(isWriteSubmission(submission)).toBe(true);
  });
});
