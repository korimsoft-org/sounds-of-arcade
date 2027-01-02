import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {Zoom} from '../zoom.ts';
import ZoomChoice from './ZoomChoice.tsx';

describe('ZoomChoice', () => {
  it('offers 1×, 2× and 4×, with 1× picked on opening', () => {
    renderWithStore(<ZoomChoice />, createAppStore());

    expect(
      screen
        .getAllByRole<HTMLInputElement>('radio')
        .map((input: HTMLInputElement) => [
          input.closest('label')?.textContent,
          input.checked,
        ]),
    ).toStrictEqual([
      ['1×', true],
      ['2×', false],
      ['4×', false],
    ]);
  });

  it('picks another zoom', async () => {
    const store: AppStore = createAppStore();
    renderWithStore(<ZoomChoice />, store);

    await userEvent.click(screen.getByLabelText('4×'));

    expect([
      store.getState().zoom,
      screen.getByLabelText<HTMLInputElement>('4×').checked,
    ]).toStrictEqual([Zoom.Quadruple, true]);
  });
});
