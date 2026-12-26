import {describe, expect, it} from '@jest/globals';
import {haveSameValues} from './same-values.ts';

describe('haveSameValues', () => {
  it.each([
    {first: 440, second: 440, isSame: true},
    {first: 440, second: 300, isSame: false},
    {first: {a: 1, b: [2]}, second: {b: [2], a: 1}, isSame: true},
    {first: {a: {b: 1}}, second: {a: {b: 2}}, isSame: false},
    {first: [1], second: [1, 2], isSame: false},
    {first: {a: 1}, second: {b: 1}, isSame: false},
    {first: {a: 1}, second: null, isSame: false},
  ])(
    'compares $first with $second: $isSame',
    ({
      first,
      second,
      isSame,
    }: {
      first: unknown;
      second: unknown;
      isSame: boolean;
    }) => {
      expect(haveSameValues(first, second)).toBe(isSame);
    },
  );
});
