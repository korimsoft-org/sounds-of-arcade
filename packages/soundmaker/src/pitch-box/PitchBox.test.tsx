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

const slideFields: string[] = ['Slide to (Hz)', 'Slide time (s)', 'Slide bend'];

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
          slide: {active: true, frequency: 110, seconds: 0.1, bend: 1},
        },
      },
    ]),
  });
}

function input(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
}

function slideSwitch(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('switch', {name: 'Slide'});
}

function typeInto(label: string, value: string): void {
  fireEvent.change(input(label), {target: {value}});
  fireEvent.keyDown(input(label), {key: 'Enter'});
}

describe('PitchBox', () => {
  it('opens with the slide off, its fields greyed out at 110 Hz, 0.1 s and bend 1', () => {
    renderBox(createAppStore({rows: rowsOf([openingRow('first')])}));

    expect({
      slide: slideSwitch().checked,
      fields: slideFields.map((label: string) => [
        input(label).value,
        input(label).disabled,
      ]),
    }).toStrictEqual({
      slide: false,
      fields: [
        ['110', true],
        ['0.1', true],
        ['1', true],
      ],
    });
  });

  it('opens the slide fields to edits once the slide is switched on', () => {
    renderBox(createAppStore({rows: rowsOf([openingRow('first')])}));

    fireEvent.click(slideSwitch());

    expect(
      slideFields.map((label: string) => input(label).disabled),
    ).toStrictEqual([false, false, false]);
  });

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
      active: true,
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

  it('shows nothing for a removed row', () => {
    const {container}: RenderResult = render(
      <Provider store={createAppStore({rows: rowsOf([openingRow('first')])})}>
        <PitchBox rowId="removed" />
      </Provider>,
    );

    expect(container.innerHTML).toBe('');
  });
});
