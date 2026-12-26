import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {Dynamic} from '../dynamic.ts';
import DynamicChoice from './DynamicChoice.tsx';

function renderChoice(store: AppStore): void {
  render(
    <Provider store={store}>
      <DynamicChoice />
    </Provider>,
  );
}

describe('DynamicChoice', () => {
  it('offers accent, normal and ghost, with normal picked on opening', () => {
    renderChoice(createAppStore());

    expect(
      screen
        .getAllByRole<HTMLInputElement>('radio')
        .map((input: HTMLInputElement) => [
          input.closest('label')?.textContent,
          input.checked,
        ]),
    ).toStrictEqual([
      ['Accent', false],
      ['Normal', true],
      ['Ghost', false],
    ]);
  });

  it('picks another dynamic', () => {
    const store: AppStore = createAppStore();
    renderChoice(store);

    fireEvent.click(screen.getByLabelText('Ghost'));

    expect([
      store.getState().dynamic,
      screen.getByLabelText<HTMLInputElement>('Ghost').checked,
    ]).toStrictEqual([Dynamic.Ghost, true]);
  });
});
