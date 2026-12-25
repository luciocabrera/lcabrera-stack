import type { ReactNode } from 'react';

import { describe, expect, it } from 'vite-plus/test';

import { readNodeText } from './readNodeText.util';

const Pill = ({ children }: { readonly children: ReactNode }) => (
  <span>{children}</span>
);

const NOT_A_NODE: unknown = () => 'Confirmed';

const Labelled = ({ label }: { readonly label: string }) => (
  <span>{label}</span>
);

describe('readNodeText', () => {
  it.each([
    { expected: 'No show', node: 'No show' },
    { expected: '42', node: 42 },
    { expected: '9007199254740993', node: 9_007_199_254_740_993n },
    { expected: '', node: null },
    { expected: '', node: undefined },
    { expected: '', node: true },
    { expected: '', node: false },
  ])('reads $node as "$expected"', ({ expected, node }) => {
    expect(readNodeText(node)).toBe(expected);
  });

  it('joins the text of an array in order', () => {
    expect(readNodeText(['No', ' ', 'show', 3])).toBe('No show3');
  });

  it('reads through host elements', () => {
    expect(
      readNodeText(
        <strong>
          <em>No</em> show
        </strong>,
      ),
    ).toBe('No show');
  });

  it('reads the children a component element is given', () => {
    expect(readNodeText(<Pill>Confirmed</Pill>)).toBe('Confirmed');
  });

  it('reads a fragment', () => {
    expect(
      readNodeText(
        <>
          Confirmed <Pill>total</Pill>
        </>,
      ),
    ).toBe('Confirmed total');
  });

  it('reads nothing from a component that takes its text by another prop', () => {
    expect(readNodeText(<Labelled label='Confirmed' />)).toBe('');
  });

  it('reads nothing from a child that is not a node', () => {
    expect(readNodeText(<Pill>{NOT_A_NODE as ReactNode}</Pill>)).toBe('');
  });
});
