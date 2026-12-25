import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {type AppStore, createAppStore} from '../store/store.ts';
import CompressorBox from './CompressorBox.tsx';
import type {CompressorSettings} from './settings.ts';

const switchedOn: CompressorSettings = {
  active: true,
  threshold: 0.3,
  ratio: 8,
  attack: 0.02,
  release: 0.2,
  makeupGain: 2,
};

const fieldLabels: string[] = [
  'Threshold',
  'Ratio',
  'Attack (s)',
  'Release (s)',
  'Makeup gain',
];

function renderBox(compressor: CompressorSettings): AppStore {
  const store: AppStore = createAppStore({compressor});
  render(
    <Provider store={store}>
      <CompressorBox />
    </Provider>,
  );
  return store;
}

function field(label: string): HTMLInputElement {
  return screen.getByLabelText<HTMLInputElement>(label);
}

function compressSwitch(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('switch', {name: 'Compress'});
}

describe('CompressorBox', () => {
  it('is the Compressor panel', () => {
    renderBox(switchedOn);

    expect(screen.getByRole('region', {name: 'Compressor'})).not.toBeNull();
  });

  it('shows the switch and the values of the compressor', () => {
    renderBox(switchedOn);

    expect([
      compressSwitch().checked,
      ...fieldLabels.map((label: string) => field(label).value),
    ]).toStrictEqual([true, '0.3', '8', '0.02', '0.2', '2']);
  });

  it.each([
    {active: false, state: 'greyed out', disabled: true},
    {active: true, state: 'open for typing', disabled: false},
  ])('has its fields $state while active is $active', ({active, disabled}) => {
    renderBox({...switchedOn, active});

    expect(
      fieldLabels.map((label: string) => field(label).disabled),
    ).toStrictEqual(fieldLabels.map(() => disabled));
  });

  it('shows the clip diode', () => {
    renderBox(switchedOn);

    expect(screen.getByTitle('Lit while the mix clips')).not.toBeNull();
  });

  it('switches the compressor on', () => {
    const store: AppStore = renderBox({...switchedOn, active: false});

    fireEvent.click(compressSwitch());

    expect(store.getState().compressor.active).toBe(true);
  });

  it.each([
    {label: 'Threshold', typed: '0.4', property: 'threshold', set: 0.4},
    {label: 'Ratio', typed: '30', property: 'ratio', set: 20},
    {label: 'Attack (s)', typed: '0.003', property: 'attack', set: 0.003},
    {label: 'Release (s)', typed: '3', property: 'release', set: 1},
    {label: 'Makeup gain', typed: '1.6', property: 'makeupGain', set: 1.6},
  ])(
    'sets the $property and leaves the rest: $typed typed gives $set',
    ({label, typed, property, set}) => {
      const store: AppStore = renderBox(switchedOn);

      fireEvent.change(field(label), {target: {value: typed}});
      fireEvent.blur(field(label));

      expect(store.getState().compressor).toStrictEqual({
        ...switchedOn,
        [property]: set,
      });
    },
  );
});
