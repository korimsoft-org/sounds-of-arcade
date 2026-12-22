import {describe, expect, it} from '@jest/globals';
import {act, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {Wave} from 'sounds-of-arcade-synth';
import {masterLevelSet} from '../../mixer/masterLevelSlice.ts';
import {initialSettings as initialOscillator} from '../../oscillator-box/settings.ts';
import {type Row, openingRow, rowsOf} from '../../row/settings.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import type {CompressorSettings} from '../settings.ts';
import ClipDiode from './ClipDiode.tsx';

// A square of duty 1 stays high, and the opening envelope's attack reaches 1, so the row peaks at its level.
const steadyHigh: Row = {
  ...openingRow('first'),
  oscillator: {
    ...initialOscillator,
    wave: Wave.Square,
    duty: 1,
    amplitude: 1,
  },
  level: 1,
};

const doubling: CompressorSettings = {
  active: true,
  threshold: 1,
  ratio: 1,
  attack: 0,
  release: 0,
  makeupGain: 2,
};

function renderDiode(rows: Row[], compressor: CompressorSettings): AppStore {
  const store: AppStore = createAppStore({
    rows: rowsOf(rows),
    masterLevel: 1,
    compressor,
  });
  render(
    <Provider store={store}>
      <ClipDiode />
    </Provider>,
  );
  return store;
}

function diodeState(): {text: string | null; isLit: boolean} {
  const lamp: HTMLElement = screen.getByRole('status');
  return {text: lamp.textContent, isLit: lamp.classList.contains('is-lit')};
}

const lit: ReturnType<typeof diodeState> = {text: 'The mix clips', isLit: true};

const dark: ReturnType<typeof diodeState> = {text: '', isLit: false};

describe('ClipDiode', () => {
  it('is lit while the sound clips after the compressor: a peak of 1 at makeup gain 2', () => {
    renderDiode([steadyHigh], doubling);

    expect(diodeState()).toStrictEqual(lit);
  });

  it('is dark while the sound stays within -1 to 1: a peak of 1 with the compressor off', () => {
    renderDiode([steadyHigh], {...doubling, active: false});

    expect(diodeState()).toStrictEqual(dark);
  });

  it('is lit with the compressor off too: two rows peak together at 2', () => {
    renderDiode([steadyHigh, {...steadyHigh, id: 'second'}], {
      ...doubling,
      active: false,
    });

    expect(diodeState()).toStrictEqual(lit);
  });

  it('goes dark when the sound stops clipping: master level lowered to 0.4 at makeup gain 2', () => {
    const store: AppStore = renderDiode([steadyHigh], doubling);

    act(() => {
      store.dispatch(masterLevelSet(0.4));
    });

    expect(diodeState()).toStrictEqual(dark);
  });
});
