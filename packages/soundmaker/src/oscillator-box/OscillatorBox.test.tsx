import {describe, expect, it} from '@jest/globals';
import {type RenderResult, screen, within} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {Wave} from 'sounds-of-arcade-synth';
import {typeAndPressEnter} from '../fixtures/type-into.ts';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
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
  renderWithStore(<OscillatorBox rowId={rowId} />, store);
}

function input(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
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

  it('shows the duty field, at 0.5, greyed out for the sine and open to edits for the square', async () => {
    renderBox(storeWith(sineAt440));
    const disabledForSine: boolean = input('Duty').disabled;

    await userEvent.click(input('Square'));

    expect([
      disabledForSine,
      input('Duty').disabled,
      input('Duty').value,
    ]).toStrictEqual([true, false, '0.5']);
  });

  it('greys the duty field out again when another wave is picked', async () => {
    renderBox(storeWith(sineAt440));

    await userEvent.click(input('Square'));
    await userEvent.click(input('Triangle'));

    expect(input('Duty').disabled).toBe(true);
  });

  it('sets the length of its row to 1.2 s once it is typed', async () => {
    const store: AppStore = storeWith(sineAt440);
    renderBox(store);

    await typeAndPressEnter('Length (s)', '1.2');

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

  it('lets the duty step from 0 to 1 by 0.005', async () => {
    renderBox(storeWith(sineAt440));

    await userEvent.click(input('Square'));

    expect([
      input('Duty').min,
      input('Duty').max,
      input('Duty').step,
    ]).toStrictEqual(['0', '1', '0.005']);
  });

  it('lets the frequency step only between its bounds: up to 300 Hz once the upper bound is 300 Hz', async () => {
    renderBox(storeWith(sineAt440));

    await typeAndPressEnter('Upper bound (Hz)', '300');

    expect([
      input('Frequency (Hz)').max,
      input('Lower bound (Hz)').max,
    ]).toStrictEqual(['300', '300']);
  });

  it('applies an amplitude of 0.5 as soon as it is typed, before Enter', async () => {
    const store: AppStore = storeWith(sineAt440);
    renderBox(store);

    await userEvent.clear(input('Amplitude'));
    await userEvent.type(input('Amplitude'), '0.5');

    expect(store.getState().rows.byId.first.oscillator.amplitude).toBe(0.5);
  });

  it('keeps 440 Hz while 300 is typed into the upper bound digit by digit, and pulls it to 300 Hz on Enter', async () => {
    renderBox(storeWith(sineAt440));

    await userEvent.clear(input('Upper bound (Hz)'));
    await userEvent.type(input('Upper bound (Hz)'), '300');
    const whileTyping: string = input('Frequency (Hz)').value;
    await userEvent.keyboard('{Enter}');

    expect([whileTyping, input('Frequency (Hz)').value]).toStrictEqual([
      '440',
      '300',
    ]);
  });

  it.each([
    {field: 'Frequency (Hz)', typedText: '9000', expected: '4000'},
    {field: 'Upper bound (Hz)', typedText: '50000', expected: '20000'},
    {field: 'Lower bound (Hz)', typedText: '1', expected: '20'},
    {field: 'Amplitude', typedText: '0.5', expected: '0.5'},
    {field: 'Amplitude', typedText: '3', expected: '1'},
    {field: 'Phase (cycles)', typedText: '0.25', expected: '0.25'},
    {field: 'Phase (cycles)', typedText: '-1', expected: '0'},
  ])(
    'shows $expected after $typedText is typed into $field',
    async ({
      field,
      typedText,
      expected,
    }: {
      field: string;
      typedText: string;
      expected: string;
    }) => {
      renderBox(storeWith(sineAt440));

      await typeAndPressEnter(field, typedText);

      expect(input(field).value).toBe(expected);
    },
  );

  it('pulls a typed duty above 1 down to 1', async () => {
    renderBox(storeWith(sineAt440));

    await userEvent.click(input('Square'));
    await typeAndPressEnter('Duty', '4');

    expect(input('Duty').value).toBe('1');
  });

  it('shows the seed field, at 1, greyed out for the sine and open to edits for the noise', async () => {
    renderBox(storeWith(sineAt440));
    const disabledForSine: boolean = input('Seed').disabled;

    await userEvent.click(input('Noise'));

    expect([
      disabledForSine,
      input('Seed').disabled,
      input('Seed').value,
    ]).toStrictEqual([true, false, '1']);
  });

  it('greys the phase field out for the noise only', async () => {
    renderBox(storeWith(sineAt440));
    const disabledForSine: boolean = input('Phase (cycles)').disabled;

    await userEvent.click(input('Noise'));

    expect([disabledForSine, input('Phase (cycles)').disabled]).toStrictEqual([
      false,
      true,
    ]);
  });

  it('lets the seed step from 0 to 9999 by 1', async () => {
    renderBox(storeWith(sineAt440));

    await userEvent.click(input('Noise'));

    expect([
      input('Seed').min,
      input('Seed').max,
      input('Seed').step,
    ]).toStrictEqual(['0', '9999', '1']);
  });

  it.each([
    {typedText: '42', expected: '42'},
    {typedText: '2.5', expected: '3'},
    {typedText: '12000', expected: '9999'},
  ])(
    'shows seed $expected after $typedText is typed into it',
    async ({typedText, expected}: {typedText: string; expected: string}) => {
      renderBox(storeWith(sineAt440));

      await userEvent.click(input('Noise'));
      await typeAndPressEnter('Seed', typedText);

      expect(input('Seed').value).toBe(expected);
    },
  );

  it('changes its own row only: a frequency set in the second row leaves the first at 440 Hz', async () => {
    const store: AppStore = createAppStore({
      rows: rowsOf([
        {...openingRow('first'), oscillator: sineAt440},
        {...openingRow('second'), oscillator: sineAt440},
      ]),
    });
    renderBox(store, 'second');

    await typeAndPressEnter('Frequency (Hz)', '220');

    expect([
      store.getState().rows.byId.first.oscillator.frequency,
      store.getState().rows.byId.second.oscillator.frequency,
    ]).toStrictEqual([440, 220]);
  });

  it('pulls 440 Hz up to a lower bound raised to 1000 Hz', async () => {
    renderBox(storeWith(sineAt440));

    await typeAndPressEnter('Lower bound (Hz)', '1000');

    expect(input('Frequency (Hz)').value).toBe('1000');
  });

  it('shows nothing for a removed row', () => {
    const {container}: RenderResult = renderWithStore(
      <OscillatorBox rowId="removed" />,
      createAppStore({rows: rowsOf([openingRow('first')])}),
    );

    expect(container.innerHTML).toBe('');
  });
});
