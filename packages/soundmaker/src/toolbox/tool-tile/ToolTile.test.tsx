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

describe('ToolTile', () => {
  it.each([
    {name: 'a click', press: () => fireEvent.click(tile())},
    {name: 'Enter', press: () => fireEvent.keyDown(tile(), {key: 'Enter'})},
    {name: 'Space', press: () => fireEvent.keyDown(tile(), {key: ' '})},
  ])('holds its tool on $name', ({press}) => {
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
});
