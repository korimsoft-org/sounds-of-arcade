import {describe, expect, it} from '@jest/globals';
import {renderHook} from '@testing-library/react';
import type {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {aPattern} from '../fixtures/a-pattern.ts';
import {aSongStore} from '../fixtures/a-song-store.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {sliceStateOf} from '../store/slice-state.ts';
import type {AppStore} from '../store/store.ts';
import {PatternTint, PatternUnit, aPatternLength} from './pattern.ts';
import {type NewPatternMaker, useNewPattern} from './use-new-pattern.ts';

describe('useNewPattern', () => {
  it('makes an empty pattern of the given length, with the next number, the least used colour and the time signature of the song', () => {
    const store: AppStore = aSongStore({
      timeSignature: {numerator: 7, denominator: BeatUnit.Eighth},
      nextPatternNumber: 8,
      drumPatterns: sliceStateOf([
        aPattern({id: 'verse', tint: PatternTint.Cyan}),
      ]),
    });
    const newPattern: NewPatternMaker = renderHook(() => useNewPattern(), {
      wrapper: ({children}: {children: ReactNode}) => (
        <Provider store={store}>{children}</Provider>
      ),
    }).result.current;

    expect(newPattern(aPatternLength(2, PatternUnit.Beat))).toStrictEqual({
      id: expect.any(String),
      name: 'Pattern 8',
      tint: 'violet',
      unit: 'beat',
      unitCount: 2,
      timeSignature: {numerator: 7, denominator: 8},
      hits: [],
    });
  });
});
