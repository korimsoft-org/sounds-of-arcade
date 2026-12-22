import {describe, expect, it} from '@jest/globals';
import {createAppStore} from '../store/store.ts';
import {selectCompressor} from './selectors.ts';
import type {CompressorSettings} from './settings.ts';

describe('selectCompressor', () => {
  it('gives the settings of the compressor', () => {
    const compressor: CompressorSettings = {
      active: true,
      threshold: 0.3,
      ratio: 8,
      attack: 0.02,
      release: 0.2,
      makeupGain: 2,
    };

    expect(selectCompressor(createAppStore({compressor}).getState())).toBe(
      compressor,
    );
  });
});
