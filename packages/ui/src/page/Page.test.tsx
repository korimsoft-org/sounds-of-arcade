import {describe, expect, it} from '@jest/globals';
import {render, screen, within} from '@testing-library/react';
import Page from './Page.tsx';

describe('Page', () => {
  it('holds the title of the app as its heading, and its content', () => {
    render(
      <Page title="composer">
        <p>content</p>
      </Page>,
    );
    const main: HTMLElement = screen.getByRole('main');

    expect([
      within(main).getByRole('heading', {level: 1}).textContent,
      within(main).queryByText('content') === null,
    ]).toStrictEqual(['composer', false]);
  });
});
