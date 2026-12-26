// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { isOperableElement } from './isOperableElement.util';

type Case = {
  readonly html: string;
  readonly isOperable: boolean;
  readonly title: string;
};

const build = (html: string) => {
  const template = document.createElement('template');

  template.innerHTML = html;

  return template.content.firstElementChild;
};

describe('isOperableElement', () => {
  it.each<Case>([
    {
      html: '<button tabindex="-1">Free</button>',
      isOperable: true,
      title: 'takes a button a roving grid keeps out of the tab order',
    },
    {
      html: '<a href="#a" tabindex="-1">Link</a>',
      isOperable: true,
      title: 'takes a link out of the tab order',
    },
    {
      html: '<input tabindex="-1">',
      isOperable: true,
      title: 'takes an input out of the tab order',
    },
    {
      html: '<select tabindex="-1"></select>',
      isOperable: true,
      title: 'takes a select out of the tab order',
    },
    {
      html: '<textarea tabindex="-1"></textarea>',
      isOperable: true,
      title: 'takes a textarea out of the tab order',
    },
    {
      html: '<div contenteditable="true" tabindex="-1"></div>',
      isOperable: true,
      title: 'takes an editable element out of the tab order',
    },
    {
      html: '<div tabindex="0"></div>',
      isOperable: true,
      title: 'takes anything in the tab order',
    },
    {
      html: '<div tabindex="3"></div>',
      isOperable: true,
      title: 'takes anything with a positive tab index',
    },
    {
      html: '<main tabindex="-1"></main>',
      isOperable: false,
      title: 'leaves out a container focusable only by script',
    },
    {
      html: '<table><tr><th tabindex="-1">Ana</th></tr></table>',
      isOperable: false,
      title: 'leaves out a header cell out of the tab order',
    },
    {
      html: '<div contenteditable="false" tabindex="-1"></div>',
      isOperable: false,
      title: 'leaves out an element whose editing is turned off',
    },
    {
      html: '<svg tabindex="0"></svg>',
      isOperable: false,
      title: 'leaves out an element that is not HTML',
    },
  ])('$title', ({ html, isOperable }) => {
    const element = build(html);
    const target = element?.querySelector('th') ?? element;

    expect(isOperableElement(target)).toBe(isOperable);
  });

  it('leaves out the document and a missing target', () => {
    expect(isOperableElement(document)).toBe(false);
    expect(isOperableElement(null)).toBe(false);
  });
});
