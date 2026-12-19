import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';
import {Curve} from 'sounds-of-arcade-synth';
import {type AppStore, createAppStore} from '../store/store.ts';
import EnvelopeBox from './EnvelopeBox.tsx';
import {type EnvelopeSettings, initialSettings} from './settings.ts';

function renderBox(store: AppStore = createAppStore()): void {
  render(
    <Provider store={store}>
      <EnvelopeBox />
    </Provider>,
  );
}

function input(label: string): HTMLInputElement {
  return screen.getByLabelText(label);
}

function exponentialSwitch(stageName: string): HTMLInputElement {
  return within(screen.getByRole('group', {name: stageName})).getByRole(
    'switch',
  );
}

function typeInto(label: string, value: string): void {
  fireEvent.change(input(label), {target: {value}});
  fireEvent.keyDown(input(label), {key: 'Enter'});
}

describe('EnvelopeBox', () => {
  it('opens as a plucked tone: attack 0.01 s linear, decay 0.1 s exponential, sustain 0.6, release 0.3 s exponential, gate 0.5 s, at 22 050 Hz', () => {
    renderBox();

    expect({
      attack: input('Attack (s)').value,
      attackExponential: exponentialSwitch('Attack').checked,
      decay: input('Decay (s)').value,
      decayExponential: exponentialSwitch('Decay').checked,
      sustain: input('Sustain level').value,
      release: input('Release (s)').value,
      releaseExponential: exponentialSwitch('Release').checked,
      gate: input('Gate length (s)').value,
      sampleRate: input('22 050 Hz').checked,
    }).toStrictEqual({
      attack: '0.01',
      attackExponential: false,
      decay: '0.1',
      decayExponential: true,
      sustain: '0.6',
      release: '0.3',
      releaseExponential: true,
      gate: '0.5',
      sampleRate: true,
    });
  });

  it('offers the four sample rates', () => {
    renderBox();

    expect(
      within(screen.getByRole('group', {name: 'Sample rate'}))
        .getAllByRole('radio')
        .map((radio: HTMLElement) => radio.closest('label')?.textContent),
    ).toStrictEqual(['11 025 Hz', '22 050 Hz', '32 000 Hz', '44 100 Hz']);
  });

  it('has no sliders', () => {
    renderBox();

    expect(screen.queryAllByRole('slider')).toStrictEqual([]);
  });

  it.each([
    {field: 'Attack (s)', typed: '2', expected: '2'},
    {field: 'Attack (s)', typed: '12', expected: '5'},
    {field: 'Gate length (s)', typed: '-3', expected: '0'},
    {field: 'Sustain level', typed: '1.4', expected: '1'},
    {field: 'Sustain level', typed: '-0.2', expected: '0'},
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
      renderBox();

      typeInto(field, typed);

      expect(input(field).value).toBe(expected);
    },
  );

  it.each([
    {field: 'Attack (s)', max: '5'},
    {field: 'Decay (s)', max: '5'},
    {field: 'Sustain level', max: '1'},
    {field: 'Release (s)', max: '5'},
    {field: 'Gate length (s)', max: '5'},
  ])(
    'lets $field step from 0 to $max by 0.01',
    ({field, max}: {field: string; max: string}) => {
      renderBox();

      expect([
        input(field).min,
        input(field).max,
        input(field).step,
      ]).toStrictEqual(['0', max, '0.01']);
    },
  );

  it('applies a release of 1.2 s as soon as it is typed, before Enter', () => {
    const store: AppStore = createAppStore();
    renderBox(store);

    fireEvent.change(input('Release (s)'), {target: {value: '1.2'}});

    expect(store.getState().envelope.release.seconds).toBe(1.2);
  });

  it('switches the attack to exponential without changing the exponential decay and release', () => {
    const allButAttackExponential: EnvelopeSettings = {
      ...initialSettings,
      attack: {seconds: 0.01, curve: Curve.Linear},
      decay: {seconds: 0.1, curve: Curve.Exponential},
      release: {seconds: 0.3, curve: Curve.Exponential},
    };
    renderBox(createAppStore({envelope: allButAttackExponential}));

    fireEvent.click(exponentialSwitch('Attack'));

    expect([
      exponentialSwitch('Attack').checked,
      exponentialSwitch('Decay').checked,
      exponentialSwitch('Release').checked,
    ]).toStrictEqual([true, true, true]);
  });

  it('switches an exponential decay to linear', () => {
    renderBox(
      createAppStore({
        envelope: {
          ...initialSettings,
          decay: {seconds: 0.1, curve: Curve.Exponential},
        },
      }),
    );

    fireEvent.click(exponentialSwitch('Decay'));

    expect(exponentialSwitch('Decay').checked).toBe(false);
  });

  it('picks another sample rate', () => {
    renderBox();

    fireEvent.click(input('44 100 Hz'));

    expect([
      input('44 100 Hz').checked,
      input('22 050 Hz').checked,
    ]).toStrictEqual([true, false]);
  });
});
