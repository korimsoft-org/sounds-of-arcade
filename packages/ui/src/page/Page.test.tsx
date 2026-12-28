import {describe, expect, it} from '@jest/globals';
import {
  type RenderResult,
  render,
  screen,
  within,
} from '@testing-library/react';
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

  it.each([
    {name: 'its overlay', overlay: <p>editor</p>, overlayText: 'editor'},
    {
      name: 'no overlay without one',
      overlay: undefined,
      overlayText: undefined,
    },
  ])('holds $name, apart from its content', ({overlay, overlayText}) => {
    const {container}: RenderResult = render(
      <Page title="composer" overlay={overlay}>
        <p>content</p>
      </Page>,
    );

    expect(container.querySelector('.page-overlay')?.textContent).toBe(
      overlayText,
    );
  });
});
