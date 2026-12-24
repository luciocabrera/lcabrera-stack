// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup } from '@testing-library/react';
import { useSyncExternalStore } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { expectServerMarkupMatchesClient } from './expectServerMarkupMatchesClient.util';

afterEach(cleanup);

const unsubscribe = () => undefined;

const subscribe = () => unsubscribe;

const RuntimeLabel = () => (
  <span>
    {useSyncExternalStore(
      subscribe,
      () => 'client',
      () => 'server',
    )}
  </span>
);

const styles = stylex.create({
  margin: (marginTop: string) => ({ marginTop }),
});

const RuntimeMargin = () => (
  <p
    {...stylex.props(
      styles.margin(
        useSyncExternalStore(
          subscribe,
          () => '2px',
          () => '1px',
        ),
      ),
    )}
  >
    Styled
  </p>
);

describe('expectServerMarkupMatchesClient', () => {
  it('passes a tree that renders the same markup on both sides', () => {
    expectServerMarkupMatchesClient(
      <p className='same' id='shared'>
        Same
      </p>,
    );
  });

  it('compares a style attribute by its declarations, not by how it is spelled', () => {
    expectServerMarkupMatchesClient(
      <p {...stylex.props(styles.margin('1px'))}>Styled</p>,
    );
  });

  it('fails a tree whose style declarations differ between the server and the client', () => {
    expect(() => {
      expectServerMarkupMatchesClient(<RuntimeMargin />);
    }).toThrow(/expected false to be true/);
  });

  it('fails a tree whose server markup differs from the client render', () => {
    expect(() => {
      expectServerMarkupMatchesClient(<RuntimeLabel />);
    }).toThrow(/expected false to be true/);
  });

  it('fails a tree that does not render exactly one root node', () => {
    expect(() => {
      expectServerMarkupMatchesClient(
        <>
          <span>One</span>
          <span>Two</span>
        </>,
      );
    }).toThrow(/length of 1/);
  });
});
