import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../fixtures/render-with-store.tsx';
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
  renderWithStore(<CompressorBox />, store);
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

  it('switches the compressor on', async () => {
    const store: AppStore = renderBox({...switchedOn, active: false});

    await userEvent.click(compressSwitch());

    expect(store.getState().compressor.active).toBe(true);
  });

  it.each([
    {
      label: 'Threshold',
      typedText: '0.4',
      property: 'threshold',
      storedValue: 0.4,
    },
    {label: 'Ratio', typedText: '30', property: 'ratio', storedValue: 20},
    {
      label: 'Attack (s)',
      typedText: '0.003',
      property: 'attack',
      storedValue: 0.003,
    },
    {label: 'Release (s)', typedText: '3', property: 'release', storedValue: 1},
    {
      label: 'Makeup gain',
      typedText: '1.6',
      property: 'makeupGain',
      storedValue: 1.6,
    },
  ])(
    'sets the $property and leaves the rest: $typedText typed gives $storedValue',
    async ({label, typedText, property, storedValue}) => {
      const store: AppStore = renderBox(switchedOn);

      await userEvent.clear(field(label));
      await userEvent.type(field(label), typedText);
      await userEvent.tab();

      expect(store.getState().compressor).toStrictEqual({
        ...switchedOn,
        [property]: storedValue,
      });
    },
  );
});
