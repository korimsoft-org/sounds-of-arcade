import {nanoid} from '@reduxjs/toolkit';
import {
  selectNextPatternNumber,
  selectPatterns,
  selectTimeSignature,
} from '../song/selectors.ts';
import type {TimeSignature} from '../song/time-signature.ts';
import {useAppSelector} from '../store/hooks.ts';
import type {Pattern, PatternLength} from './pattern.ts';
import {numberedName} from './pattern-number.ts';
import {leastUsedTint} from './pattern-tint.ts';

export type NewPatternMaker = (length: PatternLength) => Pattern;

export function useNewPattern(): NewPatternMaker {
  const nextPatternNumber: number = useAppSelector(selectNextPatternNumber);
  const patterns: Pattern[] = useAppSelector(selectPatterns);
  const timeSignature: TimeSignature = useAppSelector(selectTimeSignature);

  return (length: PatternLength): Pattern => ({
    ...length,
    id: nanoid(),
    name: numberedName(nextPatternNumber),
    tint: leastUsedTint(patterns),
    timeSignature,
    hits: [],
  });
}
