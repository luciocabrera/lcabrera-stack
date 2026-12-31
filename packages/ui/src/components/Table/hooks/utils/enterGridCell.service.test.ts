// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { enterGridCell } from './enterGridCell.service';

type MountCellArgs = {
  readonly content: string;
  readonly role?: string;
};

const mountCell = ({ content, role = 'gridcell' }: MountCellArgs) => {
  document.body.innerHTML = `<table><tbody><tr><td role="${role}" tabindex="0">${content}</td></tr></tbody></table>`;
  const cell = document.querySelector('td');

  if (cell === null) throw new Error('Missing cell');

  cell.focus();

  return cell;
};

const LINK = '<a id="link" href="#part">Part</a>';

afterEach(() => {
  document.body.replaceChildren();
});

describe('enterGridCell', () => {
  it('follows the only link of a cell on Enter', () => {
    const cell = mountCell({ content: LINK });
    const onClick = vi.fn();
    cell.addEventListener('click', onClick);

    expect(enterGridCell({ key: 'Enter', target: cell })).toBe(true);
    expect(onClick).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(cell);
  });

  it.each([
    { content: LINK, key: 'F2', name: 'the only link, on F2' },
    {
      content: `${LINK}<button>Save</button>`,
      key: 'Enter',
      name: 'the first of several',
    },
    {
      content: '<input id="link">',
      key: 'Enter',
      name: 'the only field',
    },
    {
      content: '<span data-held-tab-index="0" id="link" tabindex="-1"></span>',
      key: 'Enter',
      name: 'a control of another kind',
    },
    {
      content: `<button disabled>Save</button>${LINK}`,
      key: 'Enter',
      name: 'the first that takes it',
    },
  ])('puts the focus on $name', ({ content, key }) => {
    const cell = mountCell({ content });
    const onClick = vi.fn();
    cell.addEventListener('click', onClick);

    expect(enterGridCell({ key, target: cell })).toBe(true);
    expect(document.activeElement).toBe(document.querySelector('#link'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it.each([
    { content: LINK, key: ' ', name: 'another key' },
    { content: 'Part 1', key: 'Enter', name: 'a cell without controls' },
    {
      content: '<button disabled>Save</button>',
      key: 'Enter',
      name: 'a cell whose control is disabled',
    },
    { content: LINK, key: 'F2', name: 'no grid cell', role: 'cell' },
  ])('leaves $name alone', ({ content, key, role }) => {
    const cell = mountCell({ content, role });

    expect(enterGridCell({ key, target: cell })).toBe(false);
    expect(document.activeElement).toBe(cell);
  });

  it('leaves a target that is no element alone', () => {
    expect(enterGridCell({ key: 'F2', target: globalThis.window })).toBe(false);
  });
});
