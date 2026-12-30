import {afterEach, beforeEach, jest} from '@jest/globals';

export function fakeScrollIntoView(): void {
  beforeEach(() => {
    Element.prototype.scrollIntoView = jest.fn<() => void>();
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });
}
