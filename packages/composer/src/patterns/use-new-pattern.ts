import {nanoid} from '@reduxjs/toolkit';
import {
  selectNextPatternNumber,
  selectPatterns,
  selectTimeSignature,
} from '../song/selectors.ts';
import type {TimeSignature} from '../song/time-signature.ts';
import {useAppSelector} from '../store/hooks.ts';
import type {Pattern} from './pattern.ts';
import {leastUsedTint} from './pattern-tint.ts';

export type NewPatternMaker = (beatCount: number) => Pattern;

export function useNewPattern(): NewPatternMaker {
  const nextPatternNumber: number = useAppSelector(selectNextPatternNumber);
  const patterns: Pattern[] = useAppSelector(selectPatterns);
  const timeSignature: TimeSignature = useAppSelector(selectTimeSignature);

  return (beatCount: number): Pattern => ({
    id: nanoid(),
    name: `Pattern ${nextPatternNumber}`,
    tint: leastUsedTint(patterns),
    beatCount,
    timeSignature,
    hits: [],
  });
}
