import {afterEach, beforeEach} from '@jest/globals';

// jsdom has no pointer capture. Call it inside a describe: each of its tests gets the stand-in, and leaves none behind.
export function fakePointerCapture(): void {
  beforeEach(() => {
    Element.prototype.setPointerCapture = (): void => {};
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'setPointerCapture');
  });
}
