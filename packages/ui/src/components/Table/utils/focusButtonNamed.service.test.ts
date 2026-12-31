// @vitest-environment jsdom

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { stubElementBoxes } from '#ui/utils/tests/stubElementBoxes.util';

import { focusButtonNamed } from './focusButtonNamed.service';

const render = (html: string) => {
  document.body.innerHTML = html;

  return document.body;
};

const focused = () => {
  const { activeElement } = document;

  return activeElement?.id;
};

beforeEach(() => {
  stubElementBoxes();
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('focusButtonNamed', () => {
  it('focuses the button of the first name, wherever it stands', () => {
    const container = render(
      '<button id="b" aria-label="B"></button><button id="a" aria-label="A"></button>',
    );

    focusButtonNamed({ container, names: ['A', 'B'] });

    expect(focused()).toBe('a');
  });

  it('stops at the first button that takes the focus', () => {
    const container = render(
      '<button id="off" aria-label="A" disabled></button><button id="first" aria-label="A"></button><button id="second" aria-label="A"></button>',
    );

    focusButtonNamed({ container, names: ['A'] });

    expect(focused()).toBe('first');
  });

  it('passes over a button that does not show', () => {
    stubElementBoxes(({ id }) => id === 'hidden');
    const container = render(
      '<button id="hidden" aria-label="A"></button><button id="b" aria-label="B"></button>',
    );
    container.querySelector('button')?.focus();

    focusButtonNamed({ container, names: ['A', 'B'] });

    expect(focused()).toBe('b');
  });

  it('takes the next name when no button of the first is there', () => {
    const container = render('<button id="b" aria-label="B"></button>');

    focusButtonNamed({ container, names: ['A', 'B'] });

    expect(focused()).toBe('b');
  });

  it('leaves the focus alone without a match or a container', () => {
    const container = render('<button id="c" aria-label="C"></button>');

    focusButtonNamed({ container, names: ['A'] });
    focusButtonNamed({ container: null, names: ['C'] });

    expect(document.activeElement).toBe(document.body);
  });
});
