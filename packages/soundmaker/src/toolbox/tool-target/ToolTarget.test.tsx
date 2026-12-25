import {describe, expect, it} from '@jest/globals';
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
import ToolTarget from './ToolTarget.tsx';

const first: Row = withoutTool(openingRow('first'), Tool.Envelope);
const second: Row = withoutTool(openingRow('second'), Tool.Envelope);

function renderTarget(secondRow: Row, heldTool: Tool | null): AppStore {
  const store: AppStore = createAppStore({
    rows: rowsOf([first, secondRow]),
    toolbox: {heldTool},
  });
  render(
    <Provider store={store}>
      <ToolTarget rowId="second" />
    </Provider>,
  );
  return store;
}

function target(): HTMLElement {
  return screen.getByRole('button', {name: 'Add Envelope to row 2'});
}

describe('ToolTarget', () => {
  it.each([
    {name: 'a click', place: () => fireEvent.click(target())},
    {name: 'a drop', place: () => fireEvent.drop(target())},
  ])('adds the held tool to its own row on $name', ({place}) => {
    const store: AppStore = renderTarget(second, Tool.Envelope);

    place();

    expect([store.getState().rows, screen.queryByRole('button')]).toStrictEqual(
      [rowsOf([first, withTool(second, Tool.Envelope)]), null],
    );
  });

  it('accepts a drag over it and lights up until the drag leaves', () => {
    renderTarget(second, Tool.Envelope);

    // fireEvent gives false for an event whose default was prevented, as a drop target must.
    const isDragRefused: boolean = fireEvent.dragOver(target());
    const classOver: string = target().className;
    fireEvent.dragLeave(target());

    expect([isDragRefused, classOver, target().className]).toStrictEqual([
      false,
      'tool-target is-dragged-over',
      'tool-target',
    ]);
  });

  it.each([
    {name: 'while no tool is held', row: second, heldTool: null},
    {
      name: 'when its row has the held tool',
      row: withTool(second, Tool.Envelope),
      heldTool: Tool.Envelope,
    },
  ])('is not there $name', ({row, heldTool}) => {
    renderTarget(row, heldTool);

    expect(screen.queryByRole('button')).toBeNull();
  });
});
