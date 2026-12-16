import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';
import {createAppStore} from '../store/store.ts';
import OscillatorBox from './OscillatorBox.tsx';

function renderBox(): void {
  render(
    <Provider store={createAppStore()}>
      <OscillatorBox />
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
  it('opens with a sine at 440 Hz, amplitude 1, phase 0, on a logarithmic slider from 20 Hz to 4000 Hz', () => {
    renderBox();

    expect({
      sine: input('Sine').checked,
      frequency: input('Frequency (Hz)').value,
      lower: input('Lower bound (Hz)').value,
      upper: input('Upper bound (Hz)').value,
      logarithmic: screen.getByRole<HTMLInputElement>('switch').checked,
      amplitude: input('Amplitude').value,
      phase: input('Phase').value,
    }).toStrictEqual({
      sine: true,
      frequency: '440',
      lower: '20',
      upper: '4000',
      logarithmic: true,
      amplitude: '1',
      phase: '0',
    });
  });

  it('draws the waveform plot inside the box', () => {
    renderBox();

    expect(
      within(screen.getByRole('region', {name: 'Oscillator'})).getByRole(
        'img',
        {name: 'Two cycles of the oscillator wave'},
      ),
    ).toBeTruthy();
  });

  it('offers the four waves', () => {
    renderBox();

    expect(
      screen
        .getAllByRole('radio')
        .map((radio: HTMLElement) => radio.closest('label')?.textContent),
    ).toStrictEqual(['Sine', 'Triangle', 'Sawtooth', 'Square']);
  });

  it('shows the duty slider, at 0.5, only while the square is picked', () => {
    renderBox();
    const hiddenForSine: boolean = screen.queryByLabelText('Duty') === null;

    fireEvent.click(input('Square'));

    expect([hiddenForSine, input('Duty').value]).toStrictEqual([true, '0.5']);
  });

  it('hides the duty slider again when another wave is picked', () => {
    renderBox();

    fireEvent.click(input('Square'));
    fireEvent.click(input('Triangle'));

    expect(screen.queryByLabelText('Duty')).toBeNull();
  });

  it('moves the number field with the slider: the end of the slider is the upper bound', () => {
    renderBox();

    fireEvent.change(input('Frequency'), {target: {value: '1'}});

    expect(input('Frequency (Hz)').value).toBe('4000');
  });

  it('moves the slider with the number field: 2010 Hz is halfway along a linear slider from 20 Hz to 4000 Hz', () => {
    renderBox();

    fireEvent.click(screen.getByRole('switch'));
    typeInto('Frequency (Hz)', '2010');

    expect(input('Frequency').value).toBe('0.5');
  });

  it('keeps the frequency when the slider switches between linear and logarithmic', () => {
    renderBox();

    fireEvent.click(screen.getByRole('switch'));

    expect([
      screen.getByRole<HTMLInputElement>('switch').checked,
      input('Frequency (Hz)').value,
    ]).toStrictEqual([false, '440']);
  });

  it('pulls 440 Hz to 300 Hz when the upper bound is set to 300 Hz', () => {
    renderBox();

    typeInto('Upper bound (Hz)', '300');

    expect(input('Frequency (Hz)').value).toBe('300');
  });

  it('pulls a typed frequency above the upper bound down to it', () => {
    renderBox();

    typeInto('Frequency (Hz)', '9000');

    expect(input('Frequency (Hz)').value).toBe('4000');
  });

  it('keeps the upper bound at most 20 kHz', () => {
    renderBox();

    typeInto('Upper bound (Hz)', '50000');

    expect(input('Upper bound (Hz)').value).toBe('20000');
  });

  it('keeps the lower bound at least 20 Hz', () => {
    renderBox();

    typeInto('Lower bound (Hz)', '1');

    expect(input('Lower bound (Hz)').value).toBe('20');
  });

  it('sets amplitude and phase with their sliders and shows their values', () => {
    renderBox();

    fireEvent.change(input('Amplitude'), {target: {value: '0.5'}});
    fireEvent.change(input('Phase'), {target: {value: '0.25'}});

    expect(
      screen
        .getAllByRole('status')
        .map((readout: HTMLElement) => readout.textContent),
    ).toStrictEqual(['0.50', '0.25 cycle']);
  });
});
