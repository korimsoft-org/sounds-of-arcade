import {describe, expect, it} from '@jest/globals';
import {type RenderHookResult, renderHook} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {useWindowKeyDown} from './use-window-key-down.ts';

type ListenerProps = {listener: string};

describe('useWindowKeyDown', () => {
  it('hands each key to the latest handler only, until it is unmounted', async () => {
    const heardKeys: string[] = [];
    const {rerender, unmount}: RenderHookResult<void, ListenerProps> =
      renderHook(
        ({listener}: ListenerProps) =>
          useWindowKeyDown((event: KeyboardEvent) => {
            heardKeys.push(`${listener} ${event.key}`);
          }),
        {initialProps: {listener: 'first'}},
      );

    await userEvent.keyboard('a');
    rerender({listener: 'second'});
    await userEvent.keyboard('b');
    unmount();
    await userEvent.keyboard('c');

    expect(heardKeys).toStrictEqual(['first a', 'second b']);
  });
});
