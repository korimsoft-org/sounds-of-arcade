import {describe, expect, it} from '@jest/globals';
import {
  type RenderResult,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import {Provider} from 'react-redux';
import {Wave} from 'sounds-of-arcade-synth';
import {openingRow, rowsOf} from '../row/settings.ts';
import {type AppStore, createAppStore} from '../store/store.ts';
import OscillatorBox from './OscillatorBox.tsx';
import type {OscillatorSettings} from './settings.ts';

const sineAt440: OscillatorSettings = {
  wave: Wave.Sine,
  frequency: 440,
  range: {lower: 20, upper: 4000},
  amplitude: 1,
  phase: 0,
  duty: 0.5,
  seed: 1,
  length: 0.5,
  slide: {frequency: 110, seconds: 0.1, bend: 1},
};

function storeWith(oscillator: OscillatorSettings): AppStore {
  return createAppStore({rows: rowsOf([{...openingRow('first'), oscillator}])});
}

function renderBox(store: AppStore, rowId: string = 'first'): void {
  render(
    <Provider store={store}>
      <OscillatorBox rowId={rowId} />
    </Provider>,
  );
}

function input(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
}

function typeInto(label: string, value: string): void {
  fireEvent.change(input(label), {target: {value}});
  fireEvent.keyDown(input(label), {key: 'Enter'});
}

describe('OscillatorBox', () => {
  it('opens with a sine at 440 Hz, amplitude 1, phase 0, length 0.5 s, bounded from 20 Hz to 4000 Hz', () => {
    renderBox(createAppStore({rows: rowsOf([openingRow('first')])}));

    expect({
      sine: input('Sine').checked,
      frequency: input('Frequency (Hz)').value,
      lower: input('Lower bound (Hz)').value,
      upper: input('Upper bound (Hz)').value,
      amplitude: input('Amplitude').value,
      phase: input('Phase (cycles)').value,
      length: input('Length (s)').value,
    }).toStrictEqual({
      sine: true,
      frequency: '440',
      lower: '20',
      upper: '4000',
      amplitude: '1',
      phase: '0',
      length: '0.5',
    });
  });

  it('draws the waveform plot inside the box', () => {
    renderBox(storeWith(sineAt440));

    expect(
      within(screen.getByRole('region', {name: 'Oscillator'})).getByRole(
        'img',
        {name: 'Two cycles of the oscillator wave'},
      ),
    ).toBeTruthy();
  });

  it('offers the four waves and the noise', () => {
    renderBox(storeWith(sineAt440));

    expect(
      screen
        .getAllByRole('radio')
        .map((radio: HTMLElement) => radio.closest('label')?.textContent),
    ).toStrictEqual(['Sine', 'Triangle', 'Sawtooth', 'Square', 'Noise']);
  });

  it('shows the duty field, at 0.5, greyed out for the sine and open to edits for the square', () => {
    renderBox(storeWith(sineAt440));
    const disabledForSine: boolean = input('Duty').disabled;

    fireEvent.click(input('Square'));

    expect([
      disabledForSine,
      input('Duty').disabled,
      input('Duty').value,
    ]).toStrictEqual([true, false, '0.5']);
  });

  it('greys the duty field out again when another wave is picked', () => {
    renderBox(storeWith(sineAt440));

    fireEvent.click(input('Square'));
    fireEvent.click(input('Triangle'));

    expect(input('Duty').disabled).toBe(true);
  });

  it('sets the length of its row to 1.2 s once it is typed', () => {
    const store: AppStore = storeWith(sineAt440);
    renderBox(store);

    typeInto('Length (s)', '1.2');

    expect(store.getState().rows.byId.first.oscillator.length).toBe(1.2);
  });

  it('has no sliders', () => {
    renderBox(storeWith(sineAt440));

    expect(screen.queryAllByRole('slider')).toStrictEqual([]);
  });

  it.each([
    {field: 'Frequency (Hz)', min: '20', max: '4000', step: '1'},
    {field: 'Lower bound (Hz)', min: '20', max: '4000', step: '1'},
    {field: 'Upper bound (Hz)', min: '20', max: '20000', step: '1'},
    {field: 'Amplitude', min: '0', max: '1', step: '0.01'},
    {field: 'Phase (cycles)', min: '0', max: '1', step: '0.01'},
    {field: 'Length (s)', min: '0', max: '5', step: '0.01'},
  ])(
    'lets $field step from $min to $max by $step',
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
      renderBox(storeWith(sineAt440));

      expect([
        input(field).min,
        input(field).max,
        input(field).step,
      ]).toStrictEqual([min, max, step]);
    },
  );

  it('lets the duty step from 0 to 1 by 0.005', () => {
    renderBox(storeWith(sineAt440));

    fireEvent.click(input('Square'));

    expect([
      input('Duty').min,
      input('Duty').max,
      input('Duty').step,
    ]).toStrictEqual(['0', '1', '0.005']);
  });

  it('lets the frequency step only between its bounds: up to 300 Hz once the upper bound is 300 Hz', () => {
    renderBox(storeWith(sineAt440));

    typeInto('Upper bound (Hz)', '300');

    expect([
      input('Frequency (Hz)').max,
      input('Lower bound (Hz)').max,
    ]).toStrictEqual(['300', '300']);
  });

  it('applies an amplitude of 0.5 as soon as it is typed, before Enter', () => {
    const store: AppStore = storeWith(sineAt440);
    renderBox(store);

    fireEvent.change(input('Amplitude'), {target: {value: '0.5'}});

    expect(store.getState().rows.byId.first.oscillator.amplitude).toBe(0.5);
  });

  it('keeps 440 Hz while 300 is typed into the upper bound digit by digit, and pulls it to 300 Hz on Enter', () => {
    renderBox(storeWith(sineAt440));

    fireEvent.change(input('Upper bound (Hz)'), {target: {value: '3'}});
    fireEvent.change(input('Upper bound (Hz)'), {target: {value: '30'}});
    fireEvent.change(input('Upper bound (Hz)'), {target: {value: '300'}});
    const whileTyping: string = input('Frequency (Hz)').value;
    fireEvent.keyDown(input('Upper bound (Hz)'), {key: 'Enter'});

    expect([whileTyping, input('Frequency (Hz)').value]).toStrictEqual([
      '440',
      '300',
    ]);
  });

  it('pulls a typed frequency above the upper bound down to it', () => {
    renderBox(storeWith(sineAt440));

    typeInto('Frequency (Hz)', '9000');

    expect(input('Frequency (Hz)').value).toBe('4000');
  });

  it('keeps the upper bound at most 20 kHz', () => {
    renderBox(storeWith(sineAt440));

    typeInto('Upper bound (Hz)', '50000');

    expect(input('Upper bound (Hz)').value).toBe('20000');
  });

  it('keeps the lower bound at least 20 Hz', () => {
    renderBox(storeWith(sineAt440));

    typeInto('Lower bound (Hz)', '1');

    expect(input('Lower bound (Hz)').value).toBe('20');
  });

  it.each([
    {field: 'Amplitude', typed: '0.5', expected: '0.5'},
    {field: 'Amplitude', typed: '3', expected: '1'},
    {field: 'Phase (cycles)', typed: '0.25', expected: '0.25'},
    {field: 'Phase (cycles)', typed: '-1', expected: '0'},
  ])(
    'shows $expected after $typed is typed into $field',
    ({
      field,
      typed,
      expected,
    }: {
      field: string;
      typed: string;
      expected: string;
    }) => {
      renderBox(storeWith(sineAt440));

      typeInto(field, typed);

      expect(input(field).value).toBe(expected);
    },
  );

  it('pulls a typed duty above 1 down to 1', () => {
    renderBox(storeWith(sineAt440));

    fireEvent.click(input('Square'));
    typeInto('Duty', '4');

    expect(input('Duty').value).toBe('1');
  });

  it('shows the seed field, at 1, greyed out for the sine and open to edits for the noise', () => {
    renderBox(storeWith(sineAt440));
    const disabledForSine: boolean = input('Seed').disabled;

    fireEvent.click(input('Noise'));

    expect([
      disabledForSine,
      input('Seed').disabled,
      input('Seed').value,
    ]).toStrictEqual([true, false, '1']);
  });

  it('greys the phase field out for the noise only', () => {
    renderBox(storeWith(sineAt440));
    const disabledForSine: boolean = input('Phase (cycles)').disabled;

    fireEvent.click(input('Noise'));

    expect([disabledForSine, input('Phase (cycles)').disabled]).toStrictEqual([
      false,
      true,
    ]);
  });

  it('lets the seed step from 0 to 9999 by 1', () => {
    renderBox(storeWith(sineAt440));

    fireEvent.click(input('Noise'));

    expect([
      input('Seed').min,
      input('Seed').max,
      input('Seed').step,
    ]).toStrictEqual(['0', '9999', '1']);
  });

  it.each([
    {typed: '42', expected: '42'},
    {typed: '2.5', expected: '3'},
    {typed: '12000', expected: '9999'},
  ])(
    'shows seed $expected after $typed is typed into it',
    ({typed, expected}: {typed: string; expected: string}) => {
      renderBox(storeWith(sineAt440));

      fireEvent.click(input('Noise'));
      typeInto('Seed', typed);

      expect(input('Seed').value).toBe(expected);
    },
  );

  it('changes its own row only: a frequency set in the second row leaves the first at 440 Hz', () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        {...openingRow('first'), oscillator: sineAt440},
        {...openingRow('second'), oscillator: sineAt440},
      ]),
    });
    renderBox(store, 'second');

    typeInto('Frequency (Hz)', '220');

    expect([
      store.getState().rows.byId.first.oscillator.frequency,
      store.getState().rows.byId.second.oscillator.frequency,
    ]).toStrictEqual([440, 220]);
  });

  it('pulls 440 Hz up to a lower bound raised to 1000 Hz', () => {
    renderBox(storeWith(sineAt440));

    typeInto('Lower bound (Hz)', '1000');

    expect(input('Frequency (Hz)').value).toBe('1000');
  });

  it('shows nothing for a removed row', () => {
    const {container}: RenderResult = render(
      <Provider store={createAppStore({rows: rowsOf([openingRow('first')])})}>
        <OscillatorBox rowId="removed" />
      </Provider>,
    );

    expect(container.innerHTML).toBe('');
  });
});
