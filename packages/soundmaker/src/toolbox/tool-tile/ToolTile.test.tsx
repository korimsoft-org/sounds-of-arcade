import {describe, expect, it, jest} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import {
  type Row,
  openingRow,
  rowsOf,
  withTool,
  withoutTool,
} from '../../row/settings.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {Tool} from '../tool.ts';
import ToolTile from './ToolTile.tsx';

const withoutPitch: Row = withoutTool(openingRow('first'), Tool.Pitch);

function renderTile(row: Row, heldTool: Tool | null): AppStore {
  const store: AppStore = createAppStore({
    rows: rowsOf([row]),
    toolbox: {heldTool},
  });
  render(
    <Provider store={store}>
      <ToolTile tool={Tool.Pitch} />
    </Provider>,
  );
  return store;
}

function tile(): HTMLElement {
  return screen.getByRole('button', {name: 'Add Pitch'});
}

const waysToPress: {name: string; press: () => void}[] = [
  {name: 'a click', press: () => fireEvent.click(tile())},
  {name: 'Enter', press: () => fireEvent.keyDown(tile(), {key: 'Enter'})},
  {name: 'Space', press: () => fireEvent.keyDown(tile(), {key: ' '})},
];

describe('ToolTile', () => {
  it.each(waysToPress)('holds its tool on $name', ({press}) => {
    const store: AppStore = renderTile(withoutPitch, null);

    press();

    expect([
      store.getState().toolbox.heldTool,
      tile().getAttribute('aria-pressed'),
    ]).toStrictEqual([Tool.Pitch, 'true']);
  });

  it('releases its held tool on a second click', () => {
    const store: AppStore = renderTile(withoutPitch, Tool.Pitch);

    fireEvent.click(tile());

    expect(store.getState().toolbox.heldTool).toBeNull();
  });

  it('holds its tool while it is dragged, and releases it when the drag ends', () => {
    const store: AppStore = renderTile(withoutPitch, null);

    fireEvent.dragStart(tile(), {dataTransfer: {setData: jest.fn()}});
    const heldWhileDragged: Tool | null = store.getState().toolbox.heldTool;
    fireEvent.dragEnd(tile());

    expect([heldWhileDragged, store.getState().toolbox.heldTool]).toStrictEqual(
      [Tool.Pitch, null],
    );
  });

  it('is greyed out once every row has its tool: it cannot be dragged and a click holds nothing', () => {
    const store: AppStore = renderTile(
      withTool(openingRow('first'), Tool.Pitch),
      null,
    );

    fireEvent.click(tile());

    expect([
      tile().getAttribute('aria-disabled'),
      tile().getAttribute('draggable'),
      store.getState().toolbox.heldTool,
    ]).toStrictEqual(['true', 'false', null]);
  });

  describe('while its tool is held and every row has it', () => {
    const withPitch: Row = withTool(openingRow('first'), Tool.Pitch);

    it.each(waysToPress)('releases the tool on $name', ({press}) => {
      const store: AppStore = renderTile(withPitch, Tool.Pitch);

      press();

      expect(store.getState().toolbox.heldTool).toBeNull();
    });

    it('is not greyed out, can be reached with Tab and says that a click releases the tool, but cannot be dragged', () => {
      renderTile(withPitch, Tool.Pitch);

      expect([
        tile().getAttribute('aria-disabled'),
        tile().tabIndex,
        tile().title,
        tile().getAttribute('draggable'),
      ]).toStrictEqual([
        'false',
        0,
        'Every row has Pitch already: click to let it go',
        'false',
      ]);
    });
  });
});
