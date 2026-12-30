import {describe, expect, it} from '@jest/globals';
import {screen, within} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {SampleRate} from '../sampleRateSlice.ts';
import SampleRateChoice from './SampleRateChoice.tsx';

function renderChoice(store: AppStore): void {
  renderWithStore(<SampleRateChoice />, store);
}

function radio(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
}

describe('SampleRateChoice', () => {
  it('offers the four sample rates, with 22 050 Hz picked on opening', () => {
    renderChoice(createAppStore());

    expect(
      within(screen.getByRole('group', {name: 'Sample rate'}))
        .getAllByRole<HTMLInputElement>('radio')
        .map((input: HTMLInputElement) => [
          input.closest('label')?.textContent,
          input.checked,
        ]),
    ).toStrictEqual([
      ['11 025 Hz', false],
      ['22 050 Hz', true],
      ['32 000 Hz', false],
      ['44 100 Hz', false],
    ]);
  });

  it('picks another sample rate', async () => {
    const store: AppStore = createAppStore();
    renderChoice(store);

    await userEvent.click(radio('44 100 Hz'));

    expect([
      store.getState().sampleRate,
      radio('44 100 Hz').checked,
      radio('22 050 Hz').checked,
    ]).toStrictEqual([SampleRate.Hz44100, true, false]);
  });
});
