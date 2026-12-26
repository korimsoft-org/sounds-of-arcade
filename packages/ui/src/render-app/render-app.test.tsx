import {afterEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {renderApp} from './render-app.tsx';

describe('renderApp', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('draws the app in the #root element', () => {
    document.body.innerHTML = '<div id="root"></div>';

    act(() => {
      renderApp(<p>the app</p>);
    });

    expect(screen.getByText('the app').parentElement?.id).toBe('root');
  });

  it('refuses a page without a #root element', () => {
    expect(() => renderApp(<p>the app</p>)).toThrow(
      'index.html has no #root element',
    );
  });
});
