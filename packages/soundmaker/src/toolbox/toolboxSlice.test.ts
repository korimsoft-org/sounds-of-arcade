import {describe, expect, it} from '@jest/globals';
import {soundOpened} from '../open-sound/sound-opened.ts';
import {toolAdded} from '../row/rowsSlice.ts';
import {selectSoundConfig} from '../save-export/selectors.ts';
import {createAppStore} from '../store/store.ts';
import {Tool} from './tool.ts';
import {toolHeld, toolReleased, toolboxSlice} from './toolboxSlice.ts';

const reduce: typeof toolboxSlice.reducer = toolboxSlice.reducer;

describe('toolboxSlice', () => {
  it('opens with no tool held', () => {
    expect(reduce(undefined, {type: 'init'})).toStrictEqual({heldTool: null});
  });

  it('holds a tool in place of the one held before', () => {
    expect(
      reduce({heldTool: Tool.Pitch}, toolHeld(Tool.Envelope)),
    ).toStrictEqual({heldTool: Tool.Envelope});
  });

  it.each([
    {event: 'it is released', action: toolReleased()},
    {
      event: 'a row takes it',
      action: toolAdded({rowId: 'first', tool: Tool.Pitch}),
    },
    {
      event: 'a file replaces the design',
      action: soundOpened(selectSoundConfig(createAppStore().getState())),
    },
  ])('lets the held tool go when $event', ({action}) => {
    expect(reduce({heldTool: Tool.Pitch}, action)).toStrictEqual({
      heldTool: null,
    });
  });
});
