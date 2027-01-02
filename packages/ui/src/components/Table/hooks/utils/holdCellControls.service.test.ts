// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { holdCellControls } from './holdCellControls.service';

const mount = (cells: string) => {
  document.body.innerHTML = `<table role="grid"><tbody>${cells}</tbody></table><button id="after">After</button>`;
  const body = document.querySelector('tbody');

  return { body, stop: holdCellControls(body) };
};

const row = (content: string) =>
  `<tr><td role="gridcell" tabindex="-1">${content}</td></tr>`;

const byId = (id: string) => {
  const element = document.querySelector<HTMLElement>(`#${id}`);

  if (element === null) throw new Error(`Missing ${id}`);

  return element;
};

const readTabIndex = (id: string) => byId(id).getAttribute('tabindex');

const readTabIndexes = (ids: readonly string[]) =>
  ids.map((id) => readTabIndex(id));

const settle = () => Promise.resolve();

afterEach(() => {
  document.body.replaceChildren();
});

describe('holdCellControls', () => {
  it('takes the controls of every cell out of the tab order', () => {
    mount(
      row('<a id="link" href="/a">A</a><input id="field" tabindex="0">') +
        row('<span id="text">Text</span><a id="own" tabindex="-1" href="/b">'),
    );

    expect(readTabIndexes(['link', 'field', 'text', 'own'])).toEqual([
      '-1',
      '-1',
      null,
      '-1',
    ]);
  });

  it('leaves what is not in a cell alone', () => {
    mount('<tr><th role="rowheader"><a id="heading" href="/a">A</a></th></tr>');

    expect(readTabIndex('heading')).toBeNull();
    expect(readTabIndex('after')).toBeNull();
  });

  it('gives them back in the cell the focus is in, and only there', () => {
    mount(
      row('<a id="link" href="/a">A</a><input id="field" tabindex="0">') +
        row('<a id="other" href="/b">B</a>'),
    );

    byId('field').focus();
    expect(readTabIndexes(['link', 'field', 'other'])).toEqual([
      null,
      '0',
      '-1',
    ]);

    byId('other').focus();
    expect(readTabIndexes(['link', 'field', 'other'])).toEqual([
      '-1',
      '-1',
      null,
    ]);

    byId('after').focus();
    expect(readTabIndex('other')).toBe('-1');
  });

  it('keeps them held while the cell itself has the focus', () => {
    mount(row('<a id="link" href="/a">A</a>'));
    byId('link').closest('td')?.focus();

    expect(readTabIndex('link')).toBe('-1');
  });

  it('holds the rows that mount later', async () => {
    const { body } = mount(row('<a id="link" href="/a">A</a>'));
    body?.insertAdjacentHTML('beforeend', row('<button id="late">B</button>'));
    await settle();

    expect(readTabIndex('late')).toBe('-1');
  });

  it('holds a control that asks for a stop again', async () => {
    mount(row('<a id="link" href="/a">A</a>'));
    byId('link').setAttribute('tabindex', '0');
    await settle();

    expect(readTabIndex('link')).toBe('-1');
  });

  it('holds a control with a place of its own in the tab order, and gives that back', () => {
    mount(row('<input id="field" tabindex="2">'));
    expect(readTabIndex('field')).toBe('-1');

    byId('field').focus();
    expect(byId('field').outerHTML).toBe('<input id="field" tabindex="2">');
  });

  it.each(['<div popover="auto">', '<dialog open>'])(
    'leaves the content of %s in a cell alone',
    (layer) => {
      mount(row(`${layer}<button id="item">Edit</button>`));

      expect(readTabIndex('item')).toBeNull();
    },
  );

  it('holds the cells of a grid that is itself in a dialog', () => {
    document.body.innerHTML = `<dialog open><table><tbody>${row('<a id="link" href="/a">A</a>')}</tbody></table></dialog>`;
    holdCellControls(document.querySelector('tbody'));

    expect(readTabIndex('link')).toBe('-1');
  });

  it('stops with the body, and does nothing without one', async () => {
    const { body, stop } = mount(row('<a id="link" href="/a">A</a>'));
    stop?.();
    body?.insertAdjacentHTML('beforeend', row('<button id="late">B</button>'));
    await settle();
    byId('link').focus();
    byId('after').focus();

    expect(readTabIndexes(['link', 'late'])).toEqual(['-1', null]);
    expect(holdCellControls(null)).toBeUndefined();
  });
});
