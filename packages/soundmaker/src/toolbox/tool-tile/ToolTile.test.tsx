import {describe, expect, it, jest} from '@jest/globals';
import {fireEvent, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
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
  renderWithStore(<ToolTile tool={Tool.Pitch} />, store);
  return store;
}

function tile(): HTMLElement {
  return screen.getByRole('button', {name: 'Add Pitch'});
}

async function pressOnTile(key: string): Promise<void> {
  await userEvent.tab();
  await userEvent.keyboard(key);
}

const waysToPress: {name: string; press: () => Promise<void>}[] = [
  {name: 'a click', press: () => userEvent.click(tile())},
  {name: 'Enter', press: () => pressOnTile('{Enter}')},
  {name: 'Space', press: () => pressOnTile(' ')},
];

describe('ToolTile', () => {
  it.each(waysToPress)('holds its tool on $name', async ({press}) => {
    const store: AppStore = renderTile(withoutPitch, null);

    await press();

    expect([
      store.getState().toolbox.heldTool,
      tile().getAttribute('aria-pressed'),
    ]).toStrictEqual([Tool.Pitch, 'true']);
  });

  it('releases its held tool on a second click', async () => {
    const store: AppStore = renderTile(withoutPitch, Tool.Pitch);

    await userEvent.click(tile());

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

  it('is greyed out once every row has its tool: it cannot be dragged and a click holds nothing', async () => {
    const store: AppStore = renderTile(
      withTool(openingRow('first'), Tool.Pitch),
      null,
    );

    await userEvent.click(tile());

    expect([
      tile().getAttribute('aria-disabled'),
      tile().getAttribute('draggable'),
      store.getState().toolbox.heldTool,
    ]).toStrictEqual(['true', 'false', null]);
  });

  describe('while its tool is held and every row has it', () => {
    const withPitch: Row = withTool(openingRow('first'), Tool.Pitch);

    it.each(waysToPress)('releases the tool on $name', async ({press}) => {
      const store: AppStore = renderTile(withPitch, Tool.Pitch);

      await press();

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
