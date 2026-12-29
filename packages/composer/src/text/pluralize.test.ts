import {describe, expect, it} from '@jest/globals';
import {pluralize} from './pluralize.ts';

describe('pluralize', () => {
  it.each([
    {count: 0, text: '0 bars'},
    {count: 1, text: '1 bar'},
    {count: 2, text: '2 bars'},
  ])('writes $count of the noun bar as "$text"', ({count, text}) => {
    expect(pluralize(count, 'bar')).toBe(text);
  });
});
