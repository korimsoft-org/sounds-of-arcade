import {describe, expect, it} from '@jest/globals';
import {fireEvent, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {Dynamic} from '../dynamic.ts';
import DynamicChoice from './DynamicChoice.tsx';

function renderChoice(store: AppStore): void {
  renderWithStore(<DynamicChoice />, store);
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

  it('shows the picked dynamic in the toolbar and in the pattern editor at once', async () => {
    renderWithStore(
      <>
        <DynamicChoice />
        <DynamicChoice />
      </>,
      createAppStore(),
    );

    await userEvent.click(screen.getAllByLabelText('Ghost')[0]);

    expect(
      screen
        .getAllByLabelText<HTMLInputElement>('Ghost')
        .map((input: HTMLInputElement) => input.checked),
    ).toStrictEqual([true, true]);
  });
});
