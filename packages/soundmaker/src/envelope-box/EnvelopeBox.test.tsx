import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen, within} from '@testing-library/react';
import {Provider} from 'react-redux';

import {type AppStore, createAppStore} from '../store/store.ts';
import EnvelopeBox from './EnvelopeBox.tsx';
import {initialSettings} from './settings.ts';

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

function typeInto(label: string, value: string): void {
  fireEvent.change(input(label), {target: {value}});
  fireEvent.keyDown(input(label), {key: 'Enter'});
}

describe('EnvelopeBox', () => {
  it('opens as a plucked tone: attack 0.01 s with bend 0, decay 0.1 s with bend 1, sustain 0.6, release 0.3 s with bend 1, gate 0.5 s, at 22 050 Hz', () => {
    renderBox();

    expect({
      attack: input('Attack (s)').value,
      attackBend: input('Attack bend').value,
      decay: input('Decay (s)').value,
      decayBend: input('Decay bend').value,
      sustain: input('Sustain level').value,
      release: input('Release (s)').value,
      releaseBend: input('Release bend').value,
      gate: input('Gate length (s)').value,
      sampleRate: input('22 050 Hz').checked,
    }).toStrictEqual({
      attack: '0.01',
      attackBend: '0',
      decay: '0.1',
      decayBend: '1',
      sustain: '0.6',
      release: '0.3',
      releaseBend: '1',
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
    {field: 'Decay bend', typed: '3', expected: '1'},
    {field: 'Release bend', typed: '-1.5', expected: '-1'},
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

  it.each([
    {field: 'Attack bend'},
    {field: 'Decay bend'},
    {field: 'Release bend'},
  ])('lets $field step from -1 to 1 by 0.1', ({field}: {field: string}) => {
    renderBox();

    expect([
      input(field).min,
      input(field).max,
      input(field).step,
    ]).toStrictEqual(['-1', '1', '0.1']);
  });

  it('applies a release of 1.2 s as soon as it is typed, before Enter', () => {
    const store: AppStore = createAppStore();
    renderBox(store);

    fireEvent.change(input('Release (s)'), {target: {value: '1.2'}});

    expect(store.getState().envelope.release.seconds).toBe(1.2);
  });

  it('bends the attack to start slowly without changing the bends of the decay and release', () => {
    const store: AppStore = createAppStore({
      envelope: {
        ...initialSettings,
        attack: {seconds: 0.01, bend: 0},
        decay: {seconds: 0.1, bend: 1},
        release: {seconds: 0.3, bend: 1},
      },
    });
    renderBox(store);

    typeInto('Attack bend', '-0.8');

    expect([
      store.getState().envelope.attack.bend,
      store.getState().envelope.decay.bend,
      store.getState().envelope.release.bend,
    ]).toStrictEqual([-0.8, 1, 1]);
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
