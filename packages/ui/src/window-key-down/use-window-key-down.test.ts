import {describe, expect, it} from '@jest/globals';
import {
  type RenderHookResult,
  fireEvent,
  renderHook,
} from '@testing-library/react';
import {useWindowKeyDown} from './use-window-key-down.ts';

type ListenerProps = {listener: string};

describe('useWindowKeyDown', () => {
  it('hands each key to the latest handler only, until it is unmounted', () => {
    const heardKeys: string[] = [];
    const {rerender, unmount}: RenderHookResult<void, ListenerProps> =
      renderHook(
        ({listener}: ListenerProps) =>
          useWindowKeyDown((event: KeyboardEvent) => {
            heardKeys.push(`${listener} ${event.key}`);
          }),
        {initialProps: {listener: 'first'}},
      );

    fireEvent.keyDown(document.body, {key: 'a'});
    rerender({listener: 'second'});
    fireEvent.keyDown(document.body, {key: 'b'});
    unmount();
    fireEvent.keyDown(document.body, {key: 'c'});

    expect(heardKeys).toStrictEqual(['first a', 'second b']);
  });
});
