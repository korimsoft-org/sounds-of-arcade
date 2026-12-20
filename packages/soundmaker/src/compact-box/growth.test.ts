import {describe, expect, it} from '@jest/globals';
import {growthStart} from './growth.ts';

describe('growthStart', () => {
  it('moves the centre of the open box onto the centre of the small box and shrinks it to the small box', () => {
    expect(
      growthStart(
        {left: 0, top: 100, width: 200, height: 50},
        {left: 300, top: 200, width: 400, height: 200},
      ),
    ).toBe('translate(-400px, -175px) scale(0.5, 0.25)');
  });

  it('leaves an open box lying on its small box where it is', () => {
    expect(
      growthStart(
        {left: 10, top: 20, width: 30, height: 40},
        {left: 10, top: 20, width: 30, height: 40},
      ),
    ).toBe('translate(0px, 0px) scale(1, 1)');
  });
});
