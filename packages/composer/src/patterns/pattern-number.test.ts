import {describe, expect, it} from '@jest/globals';
import {nextNumberAfter, numberedName} from './pattern-number.ts';

describe('numberedName', () => {
  it('gives the name of a new pattern', () => {
    expect(numberedName(3)).toBe('Pattern 3');
  });
});

describe('nextNumberAfter', () => {
  it.each([
    {name: 'Pattern 4', next: 5},
    {name: 'Pattern 15', next: 16},
    {name: 'Pattern 2', next: 4},
    {name: 'Verse 15', next: 4},
  ])('goes from 4 to $next when "$name" is taken', ({name, next}) => {
    expect(nextNumberAfter(name, 4)).toBe(next);
  });
});
