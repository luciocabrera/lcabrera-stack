// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { leaveGridCell } from './leaveGridCell.service';

type MountArgs = {
  readonly content: string;
  readonly role?: string;
};

const mount = ({ content, role = 'gridcell' }: MountArgs) => {
  document.body.innerHTML = `<dialog open><table><tbody><tr><td role="${role}" tabindex="0">${content}</td></tr></tbody></table></dialog>`;
  const cell = document.querySelector('td');

  if (cell === null) throw new Error('Missing cell');

  const target = document.querySelector<HTMLElement>('#target');

  target?.focus();

  return { cell, target: target ?? cell };
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('leaveGridCell', () => {
  it('goes from a control to its cell on Escape, also in a dialog', () => {
    const { cell, target } = mount({ content: '<input id="target">' });

    expect(leaveGridCell({ key: 'Escape', target })).toBe(true);
    expect(document.activeElement).toBe(cell);
  });

  it.each([
    { content: '<input id="target">', key: 'Tab', name: 'another key' },
    {
      content: '<button aria-expanded="true" id="target">Pick</button>',
      name: 'a control with an open list',
    },
    {
      content: '<div popover="auto"><button id="target">Edit</button></div>',
      name: 'an item of a menu in the cell',
    },
    {
      content: '<input id="target">',
      name: 'a control outside a grid',
      role: 'cell',
    },
  ])('stays on $name', ({ content, key = 'Escape', role }) => {
    const { cell, target } = mount({ content, role });

    expect(leaveGridCell({ key, target })).toBe(false);
    expect(document.activeElement).not.toBe(cell);
  });

  it('does nothing on the cell itself or on a target that is no element', () => {
    const { cell } = mount({ content: 'Part 1' });

    expect(leaveGridCell({ key: 'Escape', target: cell })).toBe(false);
    expect(leaveGridCell({ key: 'Escape', target: globalThis.window })).toBe(
      false,
    );
  });
});
