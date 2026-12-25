import {describe, expect, it} from '@jest/globals';
import {
  type RenderResult,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {Provider} from 'react-redux';
import {initialSettings} from '../oscillator-box/settings.ts';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import PitchBox from './PitchBox.tsx';

function renderBox(store: AppStore): void {
  render(
    <Provider store={store}>
      <PitchBox rowId="first" />
    </Provider>,
  );
}

function slidingStore(): AppStore {
  return createAppStore({
    rows: rowsOf([
      {
        ...openingRow('first'),
        oscillator: {
          ...initialSettings,
          range: {lower: 20, upper: 4000},
          slide: {frequency: 110, seconds: 0.1, bend: 1},
        },
      },
    ]),
  });
}

function input(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
}

function typeInto(label: string, value: string): void {
  fireEvent.change(input(label), {target: {value}});
  fireEvent.keyDown(input(label), {key: 'Enter'});
}

describe('PitchBox', () => {
  it.each([
    {field: 'Slide to (Hz)', min: '20', max: '4000', step: '1'},
    {field: 'Slide time (s)', min: '0', max: '5', step: '0.01'},
    {field: 'Slide bend', min: '-1', max: '1', step: '0.1'},
  ])(
    'lets $field step from $min to $max by $step, the slide target within the frequency bounds of 20 Hz to 4000 Hz',
    ({
      field,
      min,
      max,
      step,
    }: {
      field: string;
      min: string;
      max: string;
      step: string;
    }) => {
      renderBox(slidingStore());

      expect([
        input(field).min,
        input(field).max,
        input(field).step,
      ]).toStrictEqual([min, max, step]);
    },
  );

  it('slides to 55 Hz over 0.08 s with a bend of 0.5 once they are typed in', () => {
    const store: AppStore = slidingStore();
    renderBox(store);

    typeInto('Slide to (Hz)', '55');
    typeInto('Slide time (s)', '0.08');
    typeInto('Slide bend', '0.5');

    expect(store.getState().rows.byId.first.oscillator.slide).toStrictEqual({
      frequency: 55,
      seconds: 0.08,
      bend: 0.5,
    });
  });

  it('pulls a typed slide target above the upper bound of 4000 Hz down to it', () => {
    renderBox(slidingStore());

    typeInto('Slide to (Hz)', '9000');

    expect(input('Slide to (Hz)').value).toBe('4000');
  });

  it('shows nothing for a row without a pitch slide', () => {
    const {container}: RenderResult = render(
      <Provider
        store={createAppStore({
          rows: rowsOf([
            {
              ...openingRow('first'),
              oscillator: {...initialSettings, slide: null},
            },
          ]),
        })}
      >
        <PitchBox rowId="first" />
      </Provider>,
    );

    expect(container.innerHTML).toBe('');
  });

  it('shows nothing for a removed row', () => {
    const {container}: RenderResult = render(
      <Provider store={createAppStore({rows: rowsOf([openingRow('first')])})}>
        <PitchBox rowId="removed" />
      </Provider>,
    );

    expect(container.innerHTML).toBe('');
  });
});
